// FragasVoz: in pt and en the app calls itself FragasVoz. "OpenWhispr" stays only
// where it names OpenWhispr's own service: the cloud, accounts and sign-in, plans
// and billing, teams, their GitHub/Google/Slack apps and servers, their public
// model list and analytics, their founder's words, and what they label as source.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const localesDir = path.resolve(__dirname, "../../src/locales");

const KEPT_PHRASES = {
  en: [
    // Cloud service, accounts, sign-in, API and MCP
    "OpenWhispr Cloud",
    "OpenWhispr's cloud service",
    "your OpenWhispr cloud",
    "OpenWhispr account",
    "Sign in to OpenWhispr",
    "sign in to OpenWhispr",
    "requires SSO for OpenWhispr",
    "OpenWhispr API",
    "OpenWhispr MCP",
    "OpenWhispr can reach its servers",
    "Couldn't reach OpenWhispr.",
    // Plans, billing, teams and organizations
    "connect OpenWhispr to Claude",
    "Invoiced by OpenWhispr",
    "Your team is on OpenWhispr",
    "leaderboard in OpenWhispr → Insights",
    "See where I rank on OpenWhispr",
    "OpenWhispr separates private thoughts from shared work",
    "requires OpenWhispr {{version}} or newer",
    "Update OpenWhispr or contact your administrator",
    "Update OpenWhispr to use your organization’s approved models",
    // Their apps registered with GitHub, Google and Slack
    "OpenWhispr GitHub App",
    "OpenWhispr's authorization",
    "admin needs to allow OpenWhispr",
    "Google admin to allow OpenWhispr",
    "Ask them to allow OpenWhispr",
    "OpenWhispr stays listed",
    "OpenWhispr doesn't have permission to post there",
    // Their analytics, model list, outages, founder and source label
    "Help us improve OpenWhispr",
    "OpenWhispr's public model list",
    "not an OpenWhispr outage",
    "Thanks for trying OpenWhispr!",
    "what would you love OpenWhispr to do for you?",
    "Source: OpenWhispr —",
  ],
  pt: [
    "OpenWhispr Cloud",
    "serviço de nuvem do OpenWhispr",
    "sua nuvem OpenWhispr",
    "conta OpenWhispr",
    "Entre no OpenWhispr para conectar",
    "entre no OpenWhispr e autorize o acesso",
    "exige SSO para o OpenWhispr",
    "API do OpenWhispr",
    "OpenWhispr MCP",
    "o OpenWhispr conseguir acessar seus servidores",
    "o OpenWhispr consiga acessar seus servidores",
    "Não foi possível acessar o OpenWhispr.",
    "conectar o OpenWhispr ao Claude",
    "Faturado pela OpenWhispr",
    "Sua equipe já está no OpenWhispr",
    "classificação em OpenWhispr → Insights",
    "Veja minha posição no OpenWhispr",
    "O OpenWhispr separa pensamentos privados",
    "exige o OpenWhispr {{version}} ou mais recente",
    "requer OpenWhispr {{version}} ou posterior",
    "Atualize o OpenWhispr ou entre em contato com o administrador",
    "Atualize o OpenWhispr para usar os modelos aprovados",
    "aplicativo OpenWhispr do GitHub",
    "autorização do OpenWhispr",
    "permitir o OpenWhispr",
    "o OpenWhispr continua listado",
    "O OpenWhispr não tem permissão para publicar ali",
    "Ajude-nos a melhorar o OpenWhispr",
    "lista pública de modelos do OpenWhispr",
    "não uma indisponibilidade do OpenWhispr",
    "Obrigado por experimentar o OpenWhispr!",
    "o que você adoraria que o OpenWhispr fizesse por você?",
    "Fonte: OpenWhispr —",
  ],
};

// The referral card is their invite programme; its brand label is the whole string.
const KEPT_KEYS = ["referral.card.brand"];

const APP_LABELS = {
  en: {
    "tray.quit": "Quit FragasVoz",
    "tray.tooltip": "FragasVoz - Voice Dictation",
    "menu.appLabel": "FragasVoz",
    "menu.quit": "Quit FragasVoz",
  },
  pt: {
    "tray.quit": "Sair do FragasVoz",
    "tray.tooltip": "FragasVoz - Ditado por voz",
    "menu.appLabel": "FragasVoz",
    "menu.quit": "Sair do FragasVoz",
  },
};

function readStrings(locale) {
  const tree = JSON.parse(
    fs.readFileSync(path.join(localesDir, locale, "translation.json"), "utf8")
  );
  const strings = new Map();
  const walk = (node, keyPath) => {
    if (typeof node === "string") strings.set(keyPath.join("."), node);
    else if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) walk(value, [...keyPath, key]);
    }
  };
  walk(tree, []);
  return strings;
}

for (const locale of ["en", "pt"]) {
  test(`deve chamar o app de FragasVoz em ${locale} quando o texto fala deste app`, () => {
    const leftovers = [];
    for (const [key, value] of readStrings(locale)) {
      if (KEPT_KEYS.includes(key)) continue;
      const withoutKept = KEPT_PHRASES[locale].reduce(
        (text, phrase) => text.split(phrase).join(""),
        value
      );
      if (withoutKept.includes("OpenWhispr")) leftovers.push(`${key}: ${value}`);
    }
    assert.deepEqual(leftovers, []);
  });

  test(`deve mostrar FragasVoz na bandeja e no menu em ${locale} quando o app está aberto`, () => {
    const strings = readStrings(locale);
    for (const [key, expected] of Object.entries(APP_LABELS[locale])) {
      assert.equal(strings.get(key), expected, key);
    }
  });

  test(`deve manter OpenWhispr em ${locale} quando o texto fala do serviço deles`, () => {
    const strings = readStrings(locale);
    const all = [...strings.values()].join("\n");
    for (const phrase of KEPT_PHRASES[locale]) assert.ok(all.includes(phrase), phrase);
    for (const key of KEPT_KEYS) assert.equal(strings.get(key), "OpenWhispr", key);
  });
}
