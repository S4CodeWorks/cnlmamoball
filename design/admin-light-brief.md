# Admin CPM · Light

Escopo: redesenho nativo no Figma, sem alterações na aplicação ou nos dados reais.

Decisão confirmada: gerenciar clubes, jogadores e elencos é a prioridade. O usuário escolheu clube e elenco lado a lado no desktop e telas separadas no celular. Mundo visual herdado: CPM, branco/preto/azul, Manrope e Barlow Condensed, variáveis semânticas Light e componentes existentes.

Estruturas derivadas: hub de clubes com tarefas; fila de clubes e inscrições; diretório de jogadores; workspace lado a lado; página dedicada por clube; navegação por competição. Seed já executado: 4f342dc9; índices 4,3,5. Três estruturas foram apresentadas visualmente na decisão 550e1972 e a primeira foi escolhida por resposta estruturada. Construção nativa, sem comp raster.

FIRST VIEWPORT: a lista de clubes e o elenco selecionado mostram imediatamente os nomes, IDs do jogo, capitão, posição e ações. Dez segmentos representam vagas do elenco. No celular, a lista abre um detalhe com retorno explícito.

Fontes de verdade: AdminScreen.tsx, AdminAnnouncements.tsx, AdminBracketManager.tsx e lib/constants.ts. Preservar clubes e escudos, jogadores, capitão, Discord opcional, vínculos por competição, inscrições e revisão, competição/liga/mata-mata simples e ida-volta, agendamento, resultados, W.O., gols e assistências, notícias e avisos.

Restrições: elenco entre 5 e 10 jogadores; nick e ID obrigatórios; Discord opcional. Não existem pênaltis. Não inventar placar automático de W.O., vencedor de empate, publicação agendada, analytics ou rascunho de notícia. Rascunhos existem para avisos. Dados mostrados no Figma são demonstrativos.

Cobertura: desktop 1440, celular 390; entrada em 320, 768, 1024 e 2560. CRUD, carregamento, vazio, erro/recuperação, validação, foco, operação pendente e confirmação protegida. Protótipo demonstrativo, sem gravações.

Interação: seleção de clube preserva o contexto; foco visível, alvos de 44 px, rótulos em ações críticas. Transição discreta de 120 ms, sem movimento com preferência reduzida na futura implementação.
