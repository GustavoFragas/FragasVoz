// FragasVoz: a new profile starts in Portuguese, transcribing locally with Whisper
// and cleaning up locally, with Gustavo's dictionary. Whatever the user saved wins.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createRendererServer, installBrowserGlobals } = require("../lib/rendererTestHarness");

const GUSTAVO_DICTIONARY = [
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
];

// An English browser locale, so only the FragasVoz default can make the UI Portuguese.
function installNavigatorLanguage(t, language) {
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { language, languages: [language] },
  });
  t.after(() => {
    if (originalNavigator) Object.defineProperty(globalThis, "navigator", originalNavigator);
    else delete globalThis.navigator;
  });
}

async function loadSettings(t, initialStorage) {
  installNavigatorLanguage(t, "en-US");
  const { storage } = installBrowserGlobals(t, { initialStorage });
  const vite = await createRendererServer(t, { cachePrefix: "fragasvoz-defaults-test-" });
  const { useSettingsStore } = await vite.ssrLoadModule("/stores/settingsStore.ts");
  return { state: useSettingsStore.getState(), storage };
}

test("deve começar local, em português e com o dicionário do Gustavo quando o perfil é novo", async (t) => {
  const { state } = await loadSettings(t, {});

  assert.deepEqual(
    {
      uiLanguage: state.uiLanguage,
      preferredLanguage: state.preferredLanguage,
      transcriptionMode: state.transcriptionMode,
      useLocalWhisper: state.useLocalWhisper,
      localTranscriptionProvider: state.localTranscriptionProvider,
      whisperModel: state.whisperModel,
      cleanupMode: state.cleanupMode,
      customDictionary: state.customDictionary,
    },
    {
      uiLanguage: "pt",
      preferredLanguage: "pt",
      transcriptionMode: "local",
      useLocalWhisper: true,
      localTranscriptionProvider: "whisper",
      whisperModel: "turbo",
      cleanupMode: "local",
      customDictionary: GUSTAVO_DICTIONARY,
    }
  );
});

test("deve gravar notas e transcrever uploads localmente quando o perfil é novo", async (t) => {
  const { state } = await loadSettings(t, {});

  assert.deepEqual(
    {
      meetingTranscriptionMode: state.meetingTranscriptionMode,
      uploadTranscriptionMode: state.uploadTranscriptionMode,
      uploadUseLocalWhisper: state.uploadUseLocalWhisper,
    },
    { meetingTranscriptionMode: "local", uploadTranscriptionMode: "local", uploadUseLocalWhisper: true }
  );
});

test("deve manter o que o usuário salvou quando o perfil já tem escolhas", async (t) => {
  const { state } = await loadSettings(t, {
    _providerSettingsMigrated: "1",
    uiLanguage: "en",
    preferredLanguage: "es",
    transcriptionMode: "providers",
    useLocalWhisper: "false",
    cloudTranscriptionMode: "byok",
    whisperModel: "small",
    cleanupMode: "openwhispr",
    customDictionary: JSON.stringify(["Tiptap"]),
  });

  assert.deepEqual(
    {
      uiLanguage: state.uiLanguage,
      preferredLanguage: state.preferredLanguage,
      transcriptionMode: state.transcriptionMode,
      useLocalWhisper: state.useLocalWhisper,
      whisperModel: state.whisperModel,
      cleanupMode: state.cleanupMode,
      customDictionary: state.customDictionary,
    },
    {
      uiLanguage: "en",
      preferredLanguage: "es",
      transcriptionMode: "providers",
      useLocalWhisper: false,
      whisperModel: "small",
      cleanupMode: "openwhispr",
      customDictionary: ["Tiptap"],
    }
  );
});

test("deve usar um modelo Whisper que existe no catálogo quando escolhe o padrão", () => {
  const whisperModels = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, "../../model-registry/registry/whisper.json"), "utf8")
  );
  assert.equal(whisperModels.turbo.fileName, "ggml-large-v3-turbo.bin");
});

test("deve abrir o processo principal em português quando nenhum idioma foi escolhido", () => {
  const mainSource = fs.readFileSync(path.resolve(__dirname, "../../main.js"), "utf8");
  assert.equal(
    mainSource.includes("environmentManager.getUiLanguage(FRAGASVOZ_DEFAULTS.uiLanguage)"),
    true,
    "main.js falls back to the FragasVoz language, not the OS locale"
  );
});
