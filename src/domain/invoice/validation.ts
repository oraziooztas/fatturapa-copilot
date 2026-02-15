/**
 * Validazione fattura - Business rules
 * Errori e warning per guidare l'utente
 */

import { Invoice, InvoiceLineItem, RegimeFiscale, NaturaIVA } from './types';

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  field: string;
  code: string;
  message: string;
  severity: ValidationSeverity;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

interface OrganizationData {
  vatNumber: string;
  fiscalCode?: string;
  regimeFiscale: RegimeFiscale;
  addressStreet: string;
  addressCity: string;
  addressProvince: string;
  addressZip: string;
}

interface ClientData {
  vatNumber?: string;
  fiscalCode?: string;
  businessName: string;
  sdiCode?: string;
  pec?: string;
  clientType: 'B2B' | 'B2C' | 'PA';
  addressStreet: string;
  addressCity: string;
  addressProvince: string;
  addressZip: string;
}

export interface InvoiceValidationInput {
  invoice: Partial<Invoice>;
  organization: OrganizationData;
  client: ClientData;
}

/**
 * Valida una fattura completa
 */
export function validateInvoice(input: InvoiceValidationInput): ValidationResult {
  const issues: ValidationIssue[] = [];
  const { invoice, organization, client } = input;

  // === Validazioni Organizzazione ===
  if (!organization.vatNumber) {
    issues.push({
      field: 'organization.vatNumber',
      code: 'ORG_VAT_REQUIRED',
      message: 'Partita IVA cedente obbligatoria',
      severity: 'error'
    });
  } else if (!isValidVatNumber(organization.vatNumber)) {
    issues.push({
      field: 'organization.vatNumber',
      code: 'ORG_VAT_INVALID',
      message: 'Partita IVA cedente non valida',
      severity: 'error'
    });
  }

  if (!organization.addressStreet || !organization.addressCity ||
      !organization.addressProvince || !organization.addressZip) {
    issues.push({
      field: 'organization.address',
      code: 'ORG_ADDRESS_INCOMPLETE',
      message: 'Indirizzo cedente incompleto',
      severity: 'error'
    });
  }

  // === Validazioni Cliente ===
  if (!client.businessName) {
    issues.push({
      field: 'client.businessName',
      code: 'CLIENT_NAME_REQUIRED',
      message: 'Ragione sociale cliente obbligatoria',
      severity: 'error'
    });
  }

  // B2B/PA richiede P.IVA o CF
  if (client.clientType !== 'B2C') {
    if (!client.vatNumber && !client.fiscalCode) {
      issues.push({
        field: 'client.vatNumber',
        code: 'CLIENT_VAT_OR_CF_REQUIRED',
        message: 'P.IVA o Codice Fiscale cliente obbligatorio per B2B/PA',
        severity: 'error'
      });
    }
  }

  // B2C richiede CF
  if (client.clientType === 'B2C' && !client.fiscalCode) {
    issues.push({
      field: 'client.fiscalCode',
      code: 'CLIENT_CF_REQUIRED_B2C',
      message: 'Codice Fiscale obbligatorio per clienti privati',
      severity: 'error'
    });
  }

  // Validazione P.IVA cliente se presente
  if (client.vatNumber && !isValidVatNumber(client.vatNumber)) {
    issues.push({
      field: 'client.vatNumber',
      code: 'CLIENT_VAT_INVALID',
      message: 'Partita IVA cliente non valida',
      severity: 'error'
    });
  }

  // Validazione CF cliente se presente
  if (client.fiscalCode && !isValidFiscalCode(client.fiscalCode)) {
    issues.push({
      field: 'client.fiscalCode',
      code: 'CLIENT_CF_INVALID',
      message: 'Codice Fiscale cliente non valido',
      severity: 'error'
    });
  }

  // Codice SDI o PEC richiesto per B2B
  if (client.clientType === 'B2B' && !client.sdiCode && !client.pec) {
    issues.push({
      field: 'client.sdiCode',
      code: 'CLIENT_SDI_OR_PEC_REQUIRED',
      message: 'Codice SDI o PEC richiesto per invio fattura',
      severity: 'warning'
    });
  }

  // Validazione codice SDI
  if (client.sdiCode && !isValidSdiCode(client.sdiCode)) {
    issues.push({
      field: 'client.sdiCode',
      code: 'CLIENT_SDI_INVALID',
      message: 'Codice SDI deve essere di 7 caratteri alfanumerici',
      severity: 'error'
    });
  }

  if (!client.addressStreet || !client.addressCity ||
      !client.addressProvince || !client.addressZip) {
    issues.push({
      field: 'client.address',
      code: 'CLIENT_ADDRESS_INCOMPLETE',
      message: 'Indirizzo cliente incompleto',
      severity: 'error'
    });
  }

  // === Validazioni Fattura ===
  if (!invoice.invoiceNumber) {
    issues.push({
      field: 'invoice.invoiceNumber',
      code: 'INVOICE_NUMBER_REQUIRED',
      message: 'Numero fattura obbligatorio',
      severity: 'error'
    });
  }

  if (!invoice.invoiceDate) {
    issues.push({
      field: 'invoice.invoiceDate',
      code: 'INVOICE_DATE_REQUIRED',
      message: 'Data fattura obbligatoria',
      severity: 'error'
    });
  }

  // Data non nel futuro
  if (invoice.invoiceDate && invoice.invoiceDate > new Date()) {
    issues.push({
      field: 'invoice.invoiceDate',
      code: 'INVOICE_DATE_FUTURE',
      message: 'Data fattura non può essere nel futuro',
      severity: 'error'
    });
  }

  // === Validazioni Righe ===
  if (!invoice.lineItems || invoice.lineItems.length === 0) {
    issues.push({
      field: 'invoice.lineItems',
      code: 'LINE_ITEMS_REQUIRED',
      message: 'Almeno una riga richiesta',
      severity: 'error'
    });
  } else {
    invoice.lineItems.forEach((item, index) => {
      const lineIssues = validateLineItem(item, index, organization.regimeFiscale);
      issues.push(...lineIssues);
    });
  }

  // === Validazioni specifiche per regime ===
  if (organization.regimeFiscale === 'RF19') {
    // Forfettario: tutte le righe devono avere IVA 0 e natura N2.2
    invoice.lineItems?.forEach((item, index) => {
      if (item.vatRate !== 0) {
        issues.push({
          field: `lineItems[${index}].vatRate`,
          code: 'FORFETTARIO_NO_VAT',
          message: `Riga ${index + 1}: regime forfettario non prevede IVA`,
          severity: 'error'
        });
      }
      if (item.vatRate === 0 && item.vatNature !== 'N2.2') {
        issues.push({
          field: `lineItems[${index}].vatNature`,
          code: 'FORFETTARIO_NATURA_N2_2',
          message: `Riga ${index + 1}: per forfettario usare natura N2.2`,
          severity: 'warning'
        });
      }
    });
  }

  // === Validazioni PA ===
  if (client.clientType === 'PA') {
    if (!invoice.cigCode && !invoice.cupCode) {
      issues.push({
        field: 'invoice.cigCode',
        code: 'PA_CIG_CUP_RECOMMENDED',
        message: 'CIG o CUP consigliati per fatture PA',
        severity: 'warning'
      });
    }

    if (invoice.cigCode && !isValidCig(invoice.cigCode)) {
      issues.push({
        field: 'invoice.cigCode',
        code: 'CIG_INVALID',
        message: 'Formato CIG non valido (10 caratteri alfanumerici)',
        severity: 'error'
      });
    }

    if (invoice.cupCode && !isValidCup(invoice.cupCode)) {
      issues.push({
        field: 'invoice.cupCode',
        code: 'CUP_INVALID',
        message: 'Formato CUP non valido (15 caratteri alfanumerici)',
        severity: 'error'
      });
    }
  }

  // === Validazioni Importi ===
  if (invoice.totals) {
    if (invoice.totals.netToPay <= 0) {
      issues.push({
        field: 'invoice.totals.netToPay',
        code: 'NET_TO_PAY_ZERO_OR_NEGATIVE',
        message: 'Netto a pagare deve essere positivo',
        severity: 'warning'
      });
    }

    if (invoice.totals.subtotal <= 0) {
      issues.push({
        field: 'invoice.totals.subtotal',
        code: 'SUBTOTAL_ZERO_OR_NEGATIVE',
        message: 'Imponibile deve essere positivo',
        severity: 'error'
      });
    }
  }

  // Separa errori e warning
  const errors = issues.filter(i => i.severity === 'error');
  const warnings = issues.filter(i => i.severity === 'warning');

  return {
    valid: errors.length === 0,
    issues,
    errors,
    warnings
  };
}

/**
 * Valida una singola riga
 */
function validateLineItem(
  item: InvoiceLineItem,
  index: number,
  regimeFiscale: RegimeFiscale
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const prefix = `lineItems[${index}]`;

  if (!item.description || item.description.trim().length === 0) {
    issues.push({
      field: `${prefix}.description`,
      code: 'LINE_DESCRIPTION_REQUIRED',
      message: `Riga ${index + 1}: descrizione obbligatoria`,
      severity: 'error'
    });
  }

  if (item.description && item.description.length > 1000) {
    issues.push({
      field: `${prefix}.description`,
      code: 'LINE_DESCRIPTION_TOO_LONG',
      message: `Riga ${index + 1}: descrizione max 1000 caratteri`,
      severity: 'error'
    });
  }

  if (item.quantity <= 0) {
    issues.push({
      field: `${prefix}.quantity`,
      code: 'LINE_QUANTITY_INVALID',
      message: `Riga ${index + 1}: quantità deve essere positiva`,
      severity: 'error'
    });
  }

  if (item.unitPrice < 0) {
    issues.push({
      field: `${prefix}.unitPrice`,
      code: 'LINE_PRICE_NEGATIVE',
      message: `Riga ${index + 1}: prezzo non può essere negativo`,
      severity: 'error'
    });
  }

  // IVA 0 richiede natura
  if (item.vatRate === 0 && !item.vatNature) {
    issues.push({
      field: `${prefix}.vatNature`,
      code: 'LINE_VAT_NATURE_REQUIRED',
      message: `Riga ${index + 1}: natura IVA obbligatoria per aliquota 0`,
      severity: 'error'
    });
  }

  // IVA > 0 non dovrebbe avere natura
  if (item.vatRate > 0 && item.vatNature) {
    issues.push({
      field: `${prefix}.vatNature`,
      code: 'LINE_VAT_NATURE_NOT_ALLOWED',
      message: `Riga ${index + 1}: natura IVA non prevista con aliquota > 0`,
      severity: 'warning'
    });
  }

  // Aliquote IVA valide
  const validRates = [0, 4, 5, 10, 22];
  if (!validRates.includes(item.vatRate)) {
    issues.push({
      field: `${prefix}.vatRate`,
      code: 'LINE_VAT_RATE_INVALID',
      message: `Riga ${index + 1}: aliquota IVA non standard (${item.vatRate}%)`,
      severity: 'warning'
    });
  }

  return issues;
}

// === Funzioni di validazione formato ===

/**
 * Valida P.IVA italiana (11 cifre + check digit)
 */
export function isValidVatNumber(vat: string): boolean {
  const cleaned = vat.replace(/\s/g, '').toUpperCase();

  // Rimuovi eventuale prefisso IT
  const vatNumber = cleaned.startsWith('IT') ? cleaned.slice(2) : cleaned;

  if (!/^\d{11}$/.test(vatNumber)) {
    return false;
  }

  // Algoritmo Luhn per P.IVA italiana
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    let digit = parseInt(vatNumber[i], 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }

  return sum % 10 === 0;
}

/**
 * Valida Codice Fiscale italiano
 */
export function isValidFiscalCode(cf: string): boolean {
  const cleaned = cf.replace(/\s/g, '').toUpperCase();

  // CF persone fisiche: 16 caratteri alfanumerici
  if (/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(cleaned)) {
    return validateFiscalCodeChecksum(cleaned);
  }

  // CF persone giuridiche: 11 cifre (= P.IVA)
  if (/^\d{11}$/.test(cleaned)) {
    return isValidVatNumber(cleaned);
  }

  return false;
}

/**
 * Valida checksum CF persone fisiche
 */
function validateFiscalCodeChecksum(cf: string): boolean {
  const oddMap: Record<string, number> = {
    '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
    'A': 1, 'B': 0, 'C': 5, 'D': 7, 'E': 9, 'F': 13, 'G': 15, 'H': 17, 'I': 19, 'J': 21,
    'K': 2, 'L': 4, 'M': 18, 'N': 20, 'O': 11, 'P': 3, 'Q': 6, 'R': 8, 'S': 12, 'T': 14,
    'U': 16, 'V': 10, 'W': 22, 'X': 25, 'Y': 24, 'Z': 23
  };

  const evenMap: Record<string, number> = {
    '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
    'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6, 'H': 7, 'I': 8, 'J': 9,
    'K': 10, 'L': 11, 'M': 12, 'N': 13, 'O': 14, 'P': 15, 'Q': 16, 'R': 17, 'S': 18, 'T': 19,
    'U': 20, 'V': 21, 'W': 22, 'X': 23, 'Y': 24, 'Z': 25
  };

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    const char = cf[i];
    sum += i % 2 === 0 ? oddMap[char] : evenMap[char];
  }

  const checkChar = String.fromCharCode(65 + (sum % 26));
  return cf[15] === checkChar;
}

/**
 * Valida codice SDI (7 caratteri alfanumerici)
 */
export function isValidSdiCode(sdi: string): boolean {
  const cleaned = sdi.replace(/\s/g, '').toUpperCase();
  return /^[A-Z0-9]{7}$/.test(cleaned);
}

/**
 * Valida CIG (10 caratteri alfanumerici)
 */
export function isValidCig(cig: string): boolean {
  const cleaned = cig.replace(/\s/g, '').toUpperCase();
  return /^[A-Z0-9]{10}$/.test(cleaned);
}

/**
 * Valida CUP (15 caratteri alfanumerici)
 */
export function isValidCup(cup: string): boolean {
  const cleaned = cup.replace(/\s/g, '').toUpperCase();
  return /^[A-Z0-9]{15}$/.test(cleaned);
}

/**
 * Valida IBAN italiano
 */
export function isValidIban(iban: string): boolean {
  const cleaned = iban.replace(/\s/g, '').toUpperCase();

  // IBAN italiano: IT + 2 check digits + 1 CIN + 5 ABI + 5 CAB + 12 conto
  if (!/^IT\d{2}[A-Z]\d{22}$/.test(cleaned)) {
    return false;
  }

  // Validazione checksum IBAN
  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (char) =>
    (char.charCodeAt(0) - 55).toString()
  );

  let remainder = 0;
  for (const digit of numeric) {
    remainder = (remainder * 10 + parseInt(digit, 10)) % 97;
  }

  return remainder === 1;
}

/**
 * Valida CAP italiano (5 cifre)
 */
export function isValidCap(cap: string): boolean {
  return /^\d{5}$/.test(cap);
}

/**
 * Valida sigla provincia (2 lettere)
 */
export function isValidProvincia(prov: string): boolean {
  const province = [
    'AG', 'AL', 'AN', 'AO', 'AR', 'AP', 'AT', 'AV', 'BA', 'BT', 'BL', 'BN', 'BG',
    'BI', 'BO', 'BZ', 'BS', 'BR', 'CA', 'CL', 'CB', 'CE', 'CT', 'CZ', 'CH', 'CO',
    'CS', 'CR', 'KR', 'CN', 'EN', 'FM', 'FE', 'FI', 'FG', 'FC', 'FR', 'GE', 'GO',
    'GR', 'IM', 'IS', 'SP', 'AQ', 'LT', 'LE', 'LC', 'LI', 'LO', 'LU', 'MC', 'MN',
    'MS', 'MT', 'ME', 'MI', 'MO', 'MB', 'NA', 'NO', 'NU', 'OR', 'PD', 'PA', 'PR',
    'PV', 'PG', 'PU', 'PE', 'PC', 'PI', 'PT', 'PN', 'PZ', 'PO', 'RG', 'RA', 'RC',
    'RE', 'RI', 'RN', 'RM', 'RO', 'SA', 'SS', 'SV', 'SI', 'SR', 'SO', 'SU', 'TA',
    'TE', 'TR', 'TO', 'TP', 'TN', 'TV', 'TS', 'UD', 'VA', 'VE', 'VB', 'VC', 'VR',
    'VV', 'VI', 'VT'
  ];
  return province.includes(prov.toUpperCase());
}
