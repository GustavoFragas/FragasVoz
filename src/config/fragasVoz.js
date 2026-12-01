// FragasVoz: what this fork changes from OpenWhispr, in one place. Pure data with
// no imports, shared by the main process (require) and the renderer (import).

// What a profile uses until the user saves a choice of its own. OpenWhispr starts
// on its own cloud; FragasVoz starts in Portuguese, transcribing on this computer
// with Whisper large-v3-turbo ("turbo" in model-registry/registry/whisper.json)
// and cleaning up locally. On a new profile the settings store saves
// useLocalWhisper, and its first-run migration derives transcriptionMode "local"
// from it (dictation routes on the flag, the picker shows the mode).
export const FRAGASVOZ_DEFAULTS = Object.freeze({
  uiLanguage: "pt",
  preferredLanguage: "pt",
  useLocalWhisper: true,
  whisperModel: "turbo",
  cleanupMode: "local",
  customDictionary: Object.freeze([
    "Claude Code",
    "Codex",
    "Anthropic",
    "Opus",
    "Sonnet",
    "subagente",
    "subagentes",
    "MCP",
    "skill",
    "hook",
    "prompt",
    "commit",
    "push",
    "pull request",
    "branch",
    "deploy",
    "frontend",
    "backend",
    "TypeScript",
    "Swift",
    "GitHub",
    "Notion",
    "Alest",
    "Fragas",
    "FragasVoz",
    "FragasTokenPulse",
  ]),
});

// Where the updater looks for new versions. OpenWhispr's GitHub releases would
// replace this fork with OpenWhispr, so it stays null (updater off) until
// FragasVoz publishes releases of its own. Same shape as electron-updater's
// setFeedURL options; electron-builder.json's "publish" must then match it.
export const FRAGASVOZ_UPDATE_FEED = null;
