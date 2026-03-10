import "./less/furtherv-combat-log.less";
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
Hooks.on("createChatMessage", onCreateChatMessage);
Hooks.on("updateChatMessage", onUpdateChatMessage);
Hooks.on("deleteChatMessage", onDeleteChatMessage);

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

/**
 *
 * @param {foundry.documents.Combat} combat
 * @param {import("@client/documents/_types.mjs").CombatHistoryData} prior
 * @param {import("@client/documents/_types.mjs").CombatHistoryData} current
 */
async function onCombatTurnChange(combat, prior, current) {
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
