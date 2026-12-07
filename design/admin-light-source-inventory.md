# Admin · inventário de funções

Somente desenho nativo no Figma. Todos os exemplos de clubes, jogadores, placares e publicações são demonstrativos, sem alteração dos dados reais.

| Área | Funções existentes preservadas no desenho |
| --- | --- |
| Clubes | Criar, editar, excluir; nome, tag, identificador, cores; enviar, trocar e remover escudo. Cores extraídas do escudo continuam sendo detalhe do fluxo existente. |
| Elenco | Adicionar, editar, remover; nick e ID obrigatórios; Discord opcional; posição GK/VL/PV/ATK/MC; capitão; vínculos por competição; capacidade 5–10. |
| Inscrições | Fila pendente, revisão do elenco, capitão, aprovar e recusar. Aprovação cria clube/jogadores e inscrição na competição; o desenho não promete atomicidade nem desfazer uma exclusão. |
| Competições | Nome, edição, status, formato, rodada atual/total; inscrever/remover clubes, inscrever todos; liga, mata-mata de jogo único ou ida e volta. |
| Mata-mata | Fase e ordens; clube direto ou vencedor de confronto anterior; vínculos com partidas; avanço sem adversário; exclusão protegida por dependências. Empate permanece pendente. Não existem pênaltis. |
| Partidas | Busca, status, rodada; criar/editar/excluir; clubes, fase, data e horário. |
| Resultados | Placar explícito, W.O.; atribuição opcional de gols/assistências, gol contra; recalcular classificação/artilharia na implementação existente. Nenhum placar automático de W.O. é sugerido. |
| Notícias | Publicar e excluir; notícia, inscrições, comunicado ou resultado de jogo; categoria pode exigir competição/partida. Não há rascunho, edição persistida ou capa nova inventados. |
| Avisos | Criar/editar/excluir, rascunho/publicado; título, resumo, corpo; destino nenhum/jogos/classificação/clube/notícia/inscrição/regras/salvos. Sem agendamento ou segmentação de público inventados. |

Fontes: components/screens/AdminScreen.tsx, AdminAnnouncements.tsx, AdminBracketManager.tsx, lib/constants.ts. A nova busca visual de elenco e os filtros são propostas de apresentação sobre os dados já disponíveis; não representam nova infraestrutura no banco.

As telas e o protótipo não atestam validação, autenticação, persistência, responsividade em navegador ou acessibilidade de execução. A etapa atual define hierarquia, estados e medidas nativas para implementação posterior.
