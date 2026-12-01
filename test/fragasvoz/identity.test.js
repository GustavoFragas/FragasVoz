// FragasVoz: the fork presents itself under its own name and never publishes to
// OpenWhispr's release feed, while keeping the protocol and signing ids it inherits.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const builderConfig = JSON.parse(fs.readFileSync(path.join(root, "electron-builder.json"), "utf8"));

const MAC_PERMISSION_TEXTS = [
  "NSMicrophoneUsageDescription",
  "NSAudioCaptureUsageDescription",
  "NSAccessibilityUsageDescription",
  "NSCalendarsUsageDescription",
  "NSCalendarsFullAccessUsageDescription",
];

test("deve se chamar FragasVoz quando o app é empacotado", () => {
  assert.deepEqual(
    {
      productName: builderConfig.productName,
      appId: builderConfig.appId,
      dmgTitle: builderConfig.dmg.title,
    },
    { productName: "FragasVoz", appId: "com.fragas.fragasvoz", dmgTitle: "FragasVoz" }
  );
});

test("deve citar FragasVoz quando o macOS pede uma permissão", () => {
  for (const key of MAC_PERMISSION_TEXTS) {
    const text = builderConfig.mac.extendInfo[key];
    assert.match(text, /^FragasVoz /, key);
    assert.doesNotMatch(text, /OpenWhispr/, key);
  }
});

test("deve manter o protocolo e a conta de assinatura herdados quando renomeia o app", () => {
  assert.equal(builderConfig.protocols.name, "OpenWhispr Protocol");
  assert.deepEqual(builderConfig.protocols.schemes, ["openwhispr"]);
  assert.equal(builderConfig.win.azureSignOptions.codeSigningAccountName, "OpenWhispr");
});

// null, not absent: without the key, electron-builder picks GitHub on its own
// whenever GH_TOKEN or GITHUB_TOKEN is set.
test("não deve ter destino de publicação quando o FragasVoz não tem releases próprias", () => {
  assert.equal(builderConfig.publish, null);
});

// The window title, the System Settings permission guide and the dictionary
// illustration show the app's own name; the guide is where the user looks for
// it in the Accessibility list, so it must match the packaged app.
test("deve mostrar FragasVoz quando a janela, o guia de permissões e a ilustração exibem o nome", () => {
  const files = {
    "src/index.html": ["<title>FragasVoz</title>", "<title>OpenWhispr</title>"],
    "src/components/onboarding/PermissionGuideOverlay.tsx": [">FragasVoz</span>", ">OpenWhispr</span>"],
    "src/components/DictionaryEmptyIllustration.tsx": [">FragasVoz</span>", ">OpenWhispr</span>"],
  };
  for (const [file, [shown, old]] of Object.entries(files)) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.equal(source.includes(shown), true, `${file} shows FragasVoz`);
    assert.equal(source.includes(old), false, `${file} no longer shows OpenWhispr`);
  }
});

// Electron names the data folder (~/Library/Application Support/<name>) after
// package.json's productName, falling back to "name" ("open-whispr", the same
// folder OpenWhispr uses). productName keeps FragasVoz's settings apart.
test("deve guardar os dados na pasta FragasVoz quando o Electron resolve o nome do app", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.productName, "FragasVoz");
});

test("deve nomear o menu do macOS como FragasVoz quando o app abre", () => {
  const mainSource = fs.readFileSync(path.join(root, "main.js"), "utf8");
  assert.equal(mainSource.includes('app.setName("FragasVoz")'), true, "main.js names the app");
  assert.equal(mainSource.includes('app.setName("OpenWhispr")'), false, "old name is gone");
});
