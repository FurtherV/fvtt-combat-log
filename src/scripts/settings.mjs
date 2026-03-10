import { LANG_ID, MODULE_ID, SETTINGS } from "./constants.mjs";

export function registerSettings() {
  game.settings.register(MODULE_ID, SETTINGS.ENABLE_TURN_SUMMARY, {
    name: `${LANG_ID}.SETTINGS.${SETTINGS.ENABLE_TURN_SUMMARY}.name`,
    hint: `${LANG_ID}.SETTINGS.${SETTINGS.ENABLE_TURN_SUMMARY}.hint`,
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
    requiresReload: true,
  });
}

/**
 * @param {string} id
 */
export function getModuleSetting(id) {
  return game.settings.get(MODULE_ID, id);
}
