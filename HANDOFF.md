# Teleprompter — passagem para o Claude Code

## Objetivo
App web (iPhone, iPad e desktop) com dois modos: teleprompter em tela separada e gravação no mesmo aparelho.
Fica fora do Claude porque artefatos bloqueiam câmera e microfone.

## Estado
- App pronto: index.html, app.js, sw.js, manifest.webmanifest, icon.png (sem build).
- Testado só em Chromium simulado (390x844 e 1180x820) com câmera falsa: rolagem e gravação ok.
- Falta testar: Safari/iOS, câmera real, salvar/compartilhar o vídeo, tela acesa, controle Bluetooth.

## Próximos passos
1. Criar o repositório público `rafaelramalhooo/teleprompter` com estes arquivos na raiz.
2. Ativar o GitHub Pages (branch main, pasta raiz).
3. Testar no iPhone e no iPad (Safari > Compartilhar > Adicionar à Tela de Início).

## Decisões aprovadas
Roteiros salvos em cada aparelho (localStorage), com exportar/importar; sem sincronização.
Interface em português. Mostrar o plano e aguardar aprovação antes de mudanças.
