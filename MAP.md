# MAP — Project Overview

> Applicazione Next.js per la generazione di fatture elettroniche italiane (FatturaPA) in formato XML, con dominio ricco, autenticazione multi-utente e AI assistant integrato.

## Struttura

```
fatturapa-copilot/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx            # Homepage (da sviluppare)
│   ├── components/
│   │   └── ui/                 # shadcn/ui: button, input, card, dialog, table, select, tabs, form, badge, sonner, avatar, skeleton, separator, dropdown-menu
│   ├── domain/
│   │   └── invoice/
│   │       ├── types.ts        # Source of truth: Invoice, InvoiceLineItem, InvoiceTotals, tutti i codici fiscali
│   │       ├── calculations.ts # Calcoli importi, IVA, ritenuta, bollo
│   │       ├── validation.ts   # Validazione regole fiscali italiane
│   │       ├── number-generator.ts # Generazione progressivo fattura
│   │       └── index.ts
│   ├── services/
│   │   └── xml-generator/
│   │       └── codici.ts       # Tutti i codici FatturaPA (REGIMI, TIPI_DOC, NATURE_IVA, MP, TP, TC, RT, province)
│   └── lib/
│       └── utils.ts
├── package.json
├── next.config.ts
└── tsconfig.json
```

## File chiave

| File | Cosa fa |
|------|---------|
| `src/domain/invoice/types.ts` | Source of truth: tipi TypeScript per Invoice, LineItem, Totals, codici fiscali italiani |
| `src/domain/invoice/calculations.ts` | Calcolo imponibile, IVA, cassa previdenziale, marca da bollo, ritenuta, netto a pagare |
| `src/domain/invoice/validation.ts` | Validazione regole FatturaPA (NaturaIVA richiesta se aliquota=0, ecc.) |
| `src/services/xml-generator/codici.ts` | Dizionari completi: REGIMI_FISCALI, TIPI_DOCUMENTO, NATURE_IVA, MODALITA_PAGAMENTO, province italiane |
| `package.json` | Next.js 16, Prisma, Anthropic SDK, xmlbuilder2, JWT, bcrypt, zod, react-hook-form, sonner |

## Entry Points

| Azione | Comando |
|--------|---------|
| Dev | `npm run dev` |
| Build | `npm run build` |
| Lint | `npm run lint` |
| Test | `npx vitest` |

## Convenzioni

- **Linguaggio:** TypeScript strict
- **Stile:** Tailwind CSS 4 + shadcn/ui (radix-ui)
- **Database:** Prisma (provider da verificare — SQLite o PostgreSQL)
- **Deploy:** N/A (non ancora configurato)

## Note

- Domain-driven: `domain/invoice/types.ts` e' la source of truth, DB e XML si conformano ad essa
- Supporta regimi: ordinario (RF01) e forfettario (RF19) — i piu' comuni per freelance/PMI
- Anthropic SDK incluso per AI assistant (compilazione guidata fatture)
- JWT + bcrypt per auth multi-utente (studi professionali con piu' utenti)
- xmlbuilder2 per generazione XML FatturaPA conforme alle specifiche SDI
