// FragasVoz has no release feed of its own, and OpenWhispr's would replace the
// fork with OpenWhispr, so the updater must stay off: no checks, no downloads.
const test = require("node:test");
const { afterEach, beforeEach } = test;
const assert = require("node:assert/strict");
const Module = require("node:module");

process.env.NODE_ENV = "test";

const updaterModulePath = require.resolve("../../src/updater.js");
const originalLoad = Module._load;
const originalPlatform = process.platform;

const STARTUP_DELAY_MS = 3000;
const PERIODIC_INTERVAL_MS = 4 * 60 * 60 * 1000;

function makeAutoUpdater() {
  const calls = { feeds: [], checks: 0, downloads: 0 };
  return {
    calls,
    setFeedURL(feed) {
      calls.feeds.push(feed);
    },
    on() {},
    removeListener() {},
    checkForUpdates() {
      calls.checks += 1;
      return Promise.resolve({ isUpdateAvailable: true, updateInfo: { version: "99.0.0" } });
    },
    downloadUpdate() {
      calls.downloads += 1;
      return Promise.resolve();
    },
  };
}

// Loads the real updater (and the real fork config it reads) with only Electron mocked.
function loadUpdateManager(autoUpdater) {
  delete require.cache[updaterModulePath];
  Module._load = function loadWithMocks(request, parent, isMain) {
    if (request === "electron-updater") return { autoUpdater };
    if (request === "electron") {
      const emitter = { on() {}, removeListener() {} };
      return { autoUpdater: emitter, app: emitter };
    }
    if (request === "child_process") return { execSync: () => "0" };
    return originalLoad.call(this, request, parent, isMain);
  };
  const UpdateManager = require(updaterModulePath);
  return new UpdateManager();
}

beforeEach((t) => {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
  Object.defineProperty(process, "platform", { value: "darwin", configurable: true });
});

afterEach(() => {
  Module._load = originalLoad;
  Object.defineProperty(process, "platform", { value: originalPlatform, configurable: true });
});

test("não deve procurar nem baixar atualizações quando o FragasVoz não tem feed próprio", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  const autoUpdater = makeAutoUpdater();
  const manager = loadUpdateManager(autoUpdater);
  manager.setAutoUpdatesEnabled(true);

  manager.checkForUpdatesOnStartup();
  t.mock.timers.tick(STARTUP_DELAY_MS);
  t.mock.timers.tick(PERIODIC_INTERVAL_MS);
  await new Promise(setImmediate);
  const manualCheck = await manager.checkForUpdates();
  const manualDownload = await manager.downloadUpdate();
  const status = await manager.getUpdateStatus();

  assert.deepEqual(
    {
      checks: autoUpdater.calls.checks,
      downloads: autoUpdater.calls.downloads,
      manualCheckFoundUpdate: manualCheck.updateAvailable,
      manualDownloadStarted: manualDownload.success,
      supported: status.isSupported,
      automaticUpdates: status.effectiveAutoUpdatesEnabled,
    },
    {
      checks: 0,
      downloads: 0,
      manualCheckFoundUpdate: false,
      manualDownloadStarted: false,
      supported: false,
      automaticUpdates: false,
    }
  );

  manager.cleanup();
  t.mock.timers.reset();
});

test("não deve apontar o atualizador para os releases do OpenWhispr quando o app abre", () => {
  const autoUpdater = makeAutoUpdater();
  const manager = loadUpdateManager(autoUpdater);

  assert.deepEqual(
    autoUpdater.calls.feeds.filter((feed) => feed?.owner === "OpenWhispr"),
    []
  );

  manager.cleanup();
});
