import "./less/furtherv-combat-helper.less";
import { registerSettings } from "./scripts/settings.mjs";
import { CombatTurnSummary } from "./scripts/combat-turn-summary.mjs";
import { FLAGS, MODULE_ID } from "./scripts/constants.mjs";

/* -------------------------------------------- */
/*            Module Initialization             */
/* -------------------------------------------- */

Hooks.once("init", onInit);
Hooks.on("renderChatLog", onRenderChatLog);

Hooks.on("createCombat", onCreateCombat);
Hooks.on("updateCombat", onUpdateCombat);
Hooks.on("deleteCombat", onDeleteCombat);

Hooks.on("combatTurnChange", onCombatTurnChange);

Hooks.on("createCombatant", onCreateCombatant);
Hooks.on("updateCombatant", onUpdateCombatant);
Hooks.on("deleteCombatant", onDeleteCombatant);

Hooks.on("createChatMessage", onCreateChatMessage);
Hooks.on("updateChatMessage", onUpdateChatMessage);
Hooks.on("deleteChatMessage", onDeleteChatMessage);

Hooks.on("getChatMessageContextOptions", onGetChatMessageContextOptions);

function onInit() {
  registerSettings();
  CONFIG.ui.combatTurnSummary = CombatTurnSummary;
}

/**
 * @param {ChatLog} app
 * @param {HTMLElement} html
 * @param {Object} context
 * @param {Object} options
 */
function onRenderChatLog(app, html, context, options) {
  if (app.isPopout) return;
  if (!options.isFirstRender) return;

  const templateElement = document.createElement("template");
  templateElement.id = CONFIG.ui.combatTurnSummary.DEFAULT_OPTIONS.id;

  const chatForm = html.querySelector(".chat-form");
  chatForm.insertAdjacentElement("beforebegin", templateElement);

  ui.combatTurnSummary.render({ force: true });
}

function onCreateCombat(document, options, userId) {
  ui.combatTurnSummary.render();
}

function onUpdateCombat(document, changed, options, userId) {
  ui.combatTurnSummary.render();
}

function onDeleteCombat(document, options, userId) {
  ui.combatTurnSummary.render();
}

function onCreateCombatant(document, options, userId) {
  ui.combatTurnSummary.render();
}

function onUpdateCombatant(document, options, userId) {
  ui.combatTurnSummary.render();
}

function onDeleteCombatant(document, options, userId) {
  ui.combatTurnSummary.render();
}

/**
 *
 * @param {foundry.documents.Combat} combat
 * @param {import("@client/documents/_types.mjs").CombatHistoryData} prior
 * @param {import("@client/documents/_types.mjs").CombatHistoryData} current
 */
async function onCombatTurnChange(combat, prior, current) {
  // Skip if turn and round did not change
  if ((prior.turn === current.turn) && (prior.round === current.round)) return;

  if (game.user.isActiveGM)
    await combat.setFlag(MODULE_ID, FLAGS.ROUND_START, Date.now());

  ui.combatTurnSummary.render();
}

function onCreateChatMessage(document, options, userId) {
  ui.combatTurnSummary.render();
}

function onUpdateChatMessage(document, changed, options, userId) {
  ui.combatTurnSummary.render();
}

function onDeleteChatMessage(document, options, userId) {
  ui.combatTurnSummary.render();
}

function onGetChatMessageContextOptions(application, menuItems) {

  const makeIcon = (icon) => {
    return `<i class="fa-solid fa-wrench"></i> ${icon}`;
  }

  menuItems.push({
    name: "Update Targets",
    icon: makeIcon(`<i class="fa-solid fa-bullseye"></i>`),
    group: MODULE_ID,
    condition: (li) => {
      const msg = game.messages.get(li.dataset.messageId);
      if (msg == null) return false;
      if (!msg.isContentVisible) return false;
      if (!msg.isAuthor && !game.user.isGM) return false;

      if (msg.getFlag("dnd5e", "roll.type") === "attack") return msg.isRoll;
      if (msg.getFlag("dnd5e", "activity.type") === "save") return true;
      return false;
    },
    callback: (li) => {
      const data = dnd5e.utils.getTargetDescriptors();
      const msg = game.messages.get(li.dataset.messageId);
      msg?.setFlag("dnd5e", "targets", data);
      msg?._collapseTrays(li);
    },
  });

  menuItems.push({
    name: "Select All Targets",
    icon: makeIcon(`<i class="fa-solid fa-bullseye"></i>`),
    group: MODULE_ID,
    condition: (li) => {
      const msg = game.messages.get(li.dataset.messageId);
      if (msg == null) return false;
      if (!msg.isContentVisible) return false;

      if (msg.getFlag("dnd5e", "roll.type") === "attack") return msg.isRoll;
      if (msg.getFlag("dnd5e", "activity.type") === "save") return true;
      return false;
    },
    callback: (li) => {
      const msg = game.messages.get(li.dataset.messageId);
      const targets = msg.getFlag("dnd5e", "targets");
      const uuids = new Set(targets.map(x => x.uuid));
      canvas.tokens.releaseAll();
      uuids.forEach(uuid => {
        const actor = fromUuidSync(uuid);
        if (!actor) return;
        const tokens = actor.isToken ? [actor.token?.object] : actor.getActiveTokens();
        for (const token of tokens) {
          if (token?.isVisible && actor.testUserPermission(game.user, "OWNER")) {
            token.control({ releaseOthers: false });
          }
        }
      });
    },
  });

  const selectSaveTargets = (li, type) => {
    const msg = game.messages.get(li.dataset.messageId);

    let saveMessages = game.messages.filter(x =>
      (x.getFlag("dnd5e", "originatingMessage") === msg.id)
        && (x.getFlag("dnd5e", "roll.type") === "save")
        && x.isRoll,
    );

    if (type === "success") {
      saveMessages = saveMessages.filter(x => x.rolls[0].isSuccess);
    }
    if (type === "failure") {
      saveMessages = saveMessages.filter(x => x.rolls[0].isFailure);
    }

    const actors = saveMessages.map(x => x.getAssociatedActor());
    const uuids = new Set(actors.map(x => x.uuid));
    canvas.tokens.releaseAll();
    uuids.forEach(uuid => {
      const actor = fromUuidSync(uuid);
      if (!actor) return;
      const tokens = actor.isToken ? [actor.token?.object] : actor.getActiveTokens();
      for (const token of tokens) {
        if (token?.isVisible && actor.testUserPermission(game.user, "OWNER")) {
          token.control({ releaseOthers: false });
        }
      }
    });
  };

  menuItems.push({
    name: "Select Saved Targets",
    icon: makeIcon(`<i class="fa-solid fa-bullseye"></i>`),
    group: MODULE_ID,
    condition: (li) => {
      const msg = game.messages.get(li.dataset.messageId);
      if (msg == null) return false;
      if (!msg.isContentVisible) return false;

      if (msg.getFlag("dnd5e", "activity.type") === "save") return true;
      return false;
    },
    callback: (li) => selectSaveTargets(li, "success"),
  });

  menuItems.push({
    name: "Select Failed Targets",
    icon: makeIcon(`<i class="fa-solid fa-bullseye"></i>`),
    group: MODULE_ID,
    condition: (li) => {
      const msg = game.messages.get(li.dataset.messageId);
      if (msg == null) return false;
      if (!msg.isContentVisible) return false;

      if (msg.getFlag("dnd5e", "activity.type") === "save") return true;
      return false;
    },
    callback: (li) => selectSaveTargets(li, "failure"),
  });
}
