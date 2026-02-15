# FatturaPA Copilot

AI-powered management system for Italian electronic invoicing (FatturaPA), built with legal-precision financial math and comprehensive validation against Italian tax regulations.

## Features

- **Invoice Calculation Engine** -- Uses Decimal.js for arbitrary-precision arithmetic required by Italian tax law. Handles VAT grouping by rate, cassa previdenziale, ritenuta d'acconto, and automatic marca da bollo detection (mandatory stamp duty above EUR 77.47 for exempt invoices).
- **Comprehensive Italian Tax Validation** -- Validates Partita IVA (Luhn algorithm), Codice Fiscale (full 16-character checksum verification), SDI 7-character recipient codes, IBAN format with modular check, CAP/Province consistency, and CIG/CUP codes for public administration invoices.
- **Customizable Invoice Numbering** -- Format templates with configurable tokens (`{prefix}`, `{year}`, `{year2}`, `{seq:N}`, `{month}`, `{day}`) supporting multi-series numbering with automatic year-based sequential incrementing per organization.
- **Complete FatturaPA Code Registry** -- All official enumeration codes: 18 fiscal regimes, 17 document types, 20+ VAT nature codes (N1-N7 with subcategories), 23 payment methods, pension fund types (TC01-TC22), and withholding tax codes.
- **AI-Assisted Invoice Parsing** -- Anthropic Claude integration for extracting structured invoice data from unstructured text, scanned documents, and email attachments.
- **FatturaPA XML Generation** -- Full SDI XML 1.2 schema compliance with xmlbuilder2, supporting both outbound invoice generation and received XML import.
- **Multi-Tenant Architecture** -- Organization/Membership model with admin/member roles, magic link authentication, team invitations with expiring tokens, and full audit logging with before/after change tracking.
- **B2B, B2C, and PA Client Types** -- Different validation rules per client type: SDI/PEC routing for B2B, mandatory fiscal code for B2C consumers, CIG/CUP fields for public administration.
- **Regime-Specific Business Logic** -- Automatic handling of forfettario (RF19) rules: zero VAT rate, natura N2.2, mandatory stamp duty detection. Ordinario (RF01) regime supports multi-rate VAT calculation with proportional allocation.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 (strict mode) |
| UI | React 19, shadcn/ui, Tailwind CSS v4 |
| Database | PostgreSQL via Prisma ORM 7 |
| AI | Anthropic AI SDK (Claude) |
| Validation | Zod v4, react-hook-form |
| Financial Math | Decimal.js (arbitrary precision) |
| XML Processing | xmlbuilder2 |
| Auth | bcryptjs + jsonwebtoken |
| Testing | Vitest + Testing Library |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- An Anthropic API key (for AI features)

### Installation

```bash
git clone https://github.com/yourusername/fatturapa-copilot.git
cd fatturapa-copilot
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/fatturapa_copilot"
ANTHROPIC_API_KEY="sk-ant-..."
```

### Database Setup

```bash
npx prisma migrate dev
npx prisma generate
```

### Run

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Build and Test

```bash
npm run build
npx vitest run
```

## Project Structure

```
fatturapa-copilot/
├── prisma/
│   └── schema.prisma              # Multi-tenant schema: User, Organization, Membership,
│                                  # Client, Invoice, InvoiceLineItem, AuditLog, Invite
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout with theme support
│   │   └── page.tsx               # Landing page
│   ├── components/
│   │   └── ui/                    # 16 shadcn/ui primitives (dialog, form, table, tabs, etc.)
│   ├── domain/
│   │   └── invoice/
│   │       ├── types.ts           # Domain types -- single source of truth for all FatturaPA codes
│   │       ├── calculations.ts    # Decimal.js-based tax computation engine
│   │       ├── validation.ts      # P.IVA, CF, IBAN, SDI, CIG/CUP validators with checksums
│   │       ├── number-generator.ts # Configurable invoice numbering with format templates
│   │       └── index.ts           # Public barrel exports
│   ├── services/
│   │   └── xml-generator/
│   │       └── codici.ts          # Complete FatturaPA reference code tables
│   └── lib/
│       └── utils.ts               # Shared utilities (cn, etc.)
├── package.json
└── tsconfig.json
```

## Architecture Decisions

**Domain-Driven Design.** The `domain/` layer contains pure business logic with zero framework dependencies. Calculations, validation rules, and type definitions are tested in isolation and can be reused outside the web context.

**Decimal.js over native floats.** Italian tax law requires exact decimal arithmetic. Floating-point rounding errors in VAT calculations are legally non-compliant. Decimal.js with `ROUND_HALF_UP` guarantees the precision that `Number` cannot.

**Type-first validation.** TypeScript domain types serve as the source of truth. Zod schemas and Prisma models conform to them, preventing schema drift between runtime validation and compile-time guarantees.

**Separation of concerns.** The validation engine returns both errors (blocking export) and warnings (advisory), enabling progressive disclosure in the UI while maintaining strict compliance at the XML export boundary.

## License

MIT
