import { FLAGS, MODULE_ID, TEMPLATES_FOLDER } from "./constants.mjs";

const { Application, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatTurnSummary extends HandlebarsApplicationMixin(Application) {
  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}__turn-summary`,
    classes: ["ui-control"],
    tag: "div",
    window: {
      frame: false,
      positioned: false,
      title: "",
      icon: "",
      controls: [],
      minimizable: false,
      resizable: false,
      contentTag: "section",
      contentClasses: [],
    },
    actions: {},
    form: {
      handler: undefined,
      submitOnChange: false,
      closeOnSubmit: false,
    },
    position: {
      width: "auto",
      height: "auto",
    },
  };

  static PARTS = {
    content: {
      template: `${TEMPLATES_FOLDER}/turn-summary.hbs`,
    },
  };

  constructor() {
    super();
  }

  get combatStarted() {
    return game.combat?.started && (game.combat?.combatant != null);
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    if (!this.combatStarted) return context;

    const roundStart = game.combat.getFlag(MODULE_ID, FLAGS.ROUND_START) ?? 0;

    const relevantMessages = game.messages.filter(x =>
      (x.timestamp > roundStart) &&
      x.visible &&
      x.isContentVisible &&
      x.isRoll &&
      (x.speakerActor === game.combat.combatant.actor));

    const attackRolls = [];

    relevantMessages.filter(msg => msg.getFlag("dnd5e", "roll.type") === "attack").forEach(msg => {
      const roll = msg.rolls[0];

      attackRolls.push({
        cssClass: (msg.isCritical ? "critical" : (msg.isFumble ? "fumble" : "")),
        total: roll.total,
        tooltip: roll.options.advantageMode === 0 ? roll.total : roll.d20.results.map(x => x.result).join(" | "),
      });
    });

    const damageRolls = [];

    relevantMessages.filter(msg => msg.getFlag("dnd5e", "roll.type") === "damage").forEach(msg => {
      msg.rolls.forEach(roll => {
        damageRolls.push({
          cssClass: roll.isCritical ? "critical" : "",
          total: roll.total,
          tooltip: roll.total,
          type: roll.options.type,
        });
      });
    });

    context.attackRolls = attackRolls;
    context.damageRolls = damageRolls;

    return context;
  }

  /** @inheritdoc */
  _configureRenderParts(options) {
    if (!this.combatStarted) return {};
    return super._configureRenderParts();
  }

  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    this.element.classList.toggle("inactive", !this.combatStarted);
  }
}
