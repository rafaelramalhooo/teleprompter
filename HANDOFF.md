# Teleprompter — passagem para o Claude Code

## Objetivo
App web (iPhone, iPad e desktop) com dois modos: teleprompter em tela separada e gravação no mesmo aparelho.
Fica fora do Claude porque artefatos bloqueiam câmera e microfone.

## Estado
- App pronto: index.html, app.js, sw.js, manifest.webmanifest, icon.png (sem build).
- Repositório público: https://github.com/rafaelramalhooo/teleprompter (branch `main`).
- Site no ar (GitHub Pages, branch main, pasta raiz): https://rafaelramalhooo.github.io/teleprompter/
- Testado no iPhone pelo link do GitHub Pages: funcionou.
- Falta confirmar no iPad.

## Como trabalhar
- Todo o trabalho é feito pelo repositório no GitHub, sem pasta local.
- Commit e push direto na `main` (é de onde o Pages publica). Não usar outros branches.
- O sw.js guarda cache (tp-v1): depois de mudar o código, pode ser preciso recarregar a página; ao alterar arquivos em cache, aumente a versão do cache.

## Próximos passos
1. Testar no iPad (Safari > Compartilhar > Adicionar à Tela de Início).
2. Ajustes e novas funções conforme o uso real.

## Decisões aprovadas
Roteiros salvos em cada aparelho (localStorage), com exportar/importar; sem sincronização.
Interface em português. Mostrar o plano e aguardar aprovação antes de mudanças.
