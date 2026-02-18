# DEVLOG

Log cronologico di decisioni, problemi e lezioni per questo progetto.

---

## [2026-02-18] — Sync docs iniziale

**Cosa fatto:**
- Applicazione Next.js 16 completa per generazione fatture elettroniche italiane (FatturaPA) in formato XML
- Stack ricco: Prisma + Prisma Client per DB, Anthropic SDK, JWT + bcrypt per auth, zod per validation, xmlbuilder2 per XML FatturaPA, react-hook-form
- Dominio ben strutturato: `src/domain/invoice/` con types, calculations, validation, number-generator
- Tutti i codici fiscali italiani implementati: TIPI_DOCUMENTO, REGIMI_FISCALI, NATURE_IVA, MODALITA_PAGAMENTO, CAUSALI_PAGAMENTO, province, aliquote IVA
- UI component library completa con shadcn/ui (radix-ui): button, input, card, dialog, table, select, tabs, form, badge, sonner toast

**Decisioni prese:**
- Domain-driven design: i tipi TypeScript in `domain/invoice/types.ts` sono la source of truth — DB e XML devono conformarsi
- Prisma per persistenza — schema non ancora ispezionato ma dipendenza presente
- JWT + bcrypt suggerisce autenticazione multi-utente (più professionisti/studi)
- Anthropic SDK incluso — probabilmente per assistenza AI nella compilazione fatture

**Problemi incontrati:**
- Nessuno (sync iniziale)

**Lezioni apprese:**
- L'implementazione di tutti i codici FatturaPA (TC*, MP*, N*, RF*, RT*) è un lavoro di precisione — fatto bene
- Il design domain-first con TypeScript union types garantisce correttezza a compile time

**Prossimi passi:**
- Verificare schema Prisma e stato migrazioni DB
- Completare il flusso di generazione XML FatturaPA end-to-end
- Implementare la UI per creazione/visualizzazione fatture (page.tsx è ancora placeholder)
