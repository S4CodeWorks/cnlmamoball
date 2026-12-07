## verdict

1. **Resolved — saved-resource acknowledgement agreement.** `contexts/AppContext.tsx` now selects “ salva” for Notícia, Competição and Partida, retaining “ salvo” for masculine labels. Recaptured Light Compact/Dark Wide success notices visibly read “Notícia salva” without clipping or geometry changes. Unlike the original fixture-only copy evidence, `scripts/verify-news-feedback.mjs:181` asserts the actual article toolbar operation after failure/retry produces “Notícia salva” and persisted intercepted `art:news1`; lines 190–195 additionally assert actual `saveWithFeedback` operations produce “Competição salva”, “Partida salva” and “Clube salvo”, with their persisted intercepted keys. Original rollback, removal and real restoration assertions remain. The updated report and verification record 84 captures, five passed functional groups and zero browser errors. All 84 same-path PNG dimensions were checked; all seven regenerated contact sheets and relevant full-size success/error captures were opened and remain valid. No fix-batch regressions observed. No new defect hunt or second detector was performed.

## remaining

Clear for the sole scored material fix. This verdict covers that correction and its regressions, not a second whole-surface review, production persistence certification or deployment.

disposition: ship
