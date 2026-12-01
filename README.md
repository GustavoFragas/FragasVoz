# FragasVoz

O FragasVoz é o fork pessoal do Gustavo Fragas do [OpenWhispr](https://github.com/OpenWhispr/openwhispr), um app de ditado por voz para desktop (Electron + React/TypeScript). Ele usa o OpenWhispr do jeito que o Gustavo trabalha: em português, transcrevendo no próprio computador, sem depender da nuvem do OpenWhispr.

## O que muda em relação ao OpenWhispr

- **Nome**: o app se chama FragasVoz (nome do app, `appId` `com.fragas.fragasvoz`, título do DMG, menu do macOS e textos dos pedidos de permissão do macOS).
- **Textos da interface**: em português e em inglês, o app se chama FragasVoz. "OpenWhispr" continua onde o texto fala do serviço deles: OpenWhispr Cloud, conta e login, planos e cobrança, equipes e o site.
- **Sem atualização automática**: o atualizador buscava as versões oficiais do OpenWhispr, que trocariam o FragasVoz pelo OpenWhispr. Ele fica desligado enquanto o FragasVoz não tiver versões próprias, e o build não publica em lugar nenhum (`"publish": null` no `electron-builder.json`).
- **Padrões de uma instalação nova** (valem só enquanto você não escolher outra coisa):
  - interface e idioma do ditado em português;
  - transcrição local com o Whisper large-v3-turbo (modelo `turbo`);
  - revisão do texto (cleanup) local, sem a nuvem do OpenWhispr;
  - dicionário com os termos do dia a dia (Claude Code, Codex, subagente, commit, deploy, Notion, Alest, FragasVoz e outros).

Os padrões e o atualizador do fork ficam em um só arquivo: `src/config/fragasVoz.js`.

## Primeiro uso

O app funciona sem conta e sem a nuvem: na tela de boas-vindas, escolha **Continuar sem conta** e, na escolha de configuração, **No seu dispositivo** (Baixar modelos).

Essa etapa escolhe o modelo pelos idiomas do macOS. Se o macOS estiver só em inglês, ela sugere um modelo que só transcreve inglês; nesse caso, troque depois em Configurações para o Whisper `turbo`.

## Como rodar

Requer Node.js 24 (veja `.nvmrc`).

```bash
npm ci
npm run dev
```

## Como gerar o app para Mac

```bash
npm run build:mac
```

O app fica em `dist/`. Antes de empacotar, o build baixa os binários nativos (whisper.cpp, llama.cpp e outros), então precisa de internet.

O `electron-builder.json` ainda aponta para a assinatura e a notarização do OpenWhispr (Gizmo Labs). Sem esse certificado no seu Keychain, o electron-builder pula a assinatura com um aviso, e o app sai sem assinatura e sem notarização da Apple.

## Créditos

O FragasVoz é baseado no [OpenWhispr](https://github.com/OpenWhispr/openwhispr), do OpenWhispr Team. O crédito do app original é todo deles. O README original está em [README-OpenWhispr.md](README-OpenWhispr.md).

## Licença

MIT, a mesma do OpenWhispr. O arquivo [LICENSE](LICENSE) original ("Copyright (c) 2024 OpenWhispr Team") foi mantido sem alterações.
