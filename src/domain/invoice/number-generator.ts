/**
 * Generatore numero fattura
 * Gestisce formati personalizzabili e progressivi per anno
 */

export interface InvoiceNumberConfig {
  prefix?: string;           // es. "ACME"
  format: string;            // es. "{prefix}{year}-{seq:03}"
  currentSequence: number;   // prossimo numero da usare
  year?: number;             // anno (default: corrente)
}

export interface GeneratedInvoiceNumber {
  number: string;           // es. "ACME2025-001"
  nextSequence: number;     // prossimo valore seq
}

/**
 * Genera il prossimo numero fattura basato sul formato configurato
 *
 * Placeholder supportati:
 * - {prefix} → prefisso configurato
 * - {year} → anno a 4 cifre
 * - {year2} → anno a 2 cifre
 * - {seq} → numero sequenziale
 * - {seq:N} → numero sequenziale con padding N cifre (es. {seq:03} → 001)
 * - {month} → mese a 2 cifre
 * - {day} → giorno a 2 cifre
 */
export function generateInvoiceNumber(config: InvoiceNumberConfig): GeneratedInvoiceNumber {
  const {
    prefix = '',
    format,
    currentSequence,
    year = new Date().getFullYear()
  } = config;

  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const year2 = String(year).slice(-2);

  let result = format;

  // Sostituisci {prefix}
  result = result.replace(/{prefix}/g, prefix);

  // Sostituisci {year} e {year2}
  result = result.replace(/{year}/g, String(year));
  result = result.replace(/{year2}/g, year2);

  // Sostituisci {month} e {day}
  result = result.replace(/{month}/g, month);
  result = result.replace(/{day}/g, day);

  // Sostituisci {seq} o {seq:N}
  result = result.replace(/{seq(?::(\d+))?}/g, (_, padding) => {
    if (padding) {
      return String(currentSequence).padStart(parseInt(padding, 10), '0');
    }
    return String(currentSequence);
  });

  return {
    number: result,
    nextSequence: currentSequence + 1
  };
}

/**
 * Valida un formato di numerazione
 */
export function validateInvoiceNumberFormat(format: string): {
  valid: boolean;
  error?: string;
  example?: string;
} {
  // Deve contenere almeno {seq}
  if (!format.includes('{seq')) {
    return {
      valid: false,
      error: 'Il formato deve contenere {seq} o {seq:N}'
    };
  }

  // Verifica placeholder non riconosciuti
  const validPlaceholders = /\{(prefix|year|year2|month|day|seq(:\d+)?)\}/g;
  const allPlaceholders = format.match(/\{[^}]+\}/g) || [];
  const invalidPlaceholders = allPlaceholders.filter(p => !p.match(validPlaceholders));

  if (invalidPlaceholders.length > 0) {
    return {
      valid: false,
      error: `Placeholder non riconosciuti: ${invalidPlaceholders.join(', ')}`
    };
  }

  // Genera esempio
  const example = generateInvoiceNumber({
    prefix: 'ACME',
    format,
    currentSequence: 1
  }).number;

  return {
    valid: true,
    example
  };
}

/**
 * Estrae l'anno da un numero fattura (se presente)
 */
export function extractYearFromInvoiceNumber(
  invoiceNumber: string,
  format: string
): number | null {
  // Semplice euristica: cerca 4 cifre consecutive
  const yearMatch = invoiceNumber.match(/20\d{2}/);
  if (yearMatch) {
    return parseInt(yearMatch[0], 10);
  }

  // Cerca 2 cifre dopo pattern tipici
  const year2Match = invoiceNumber.match(/[-/](\d{2})[-/]?/);
  if (year2Match) {
    const year2 = parseInt(year2Match[1], 10);
    const fullYear = year2 > 50 ? 1900 + year2 : 2000 + year2;
    return fullYear;
  }

  return null;
}

/**
 * Suggerisce un formato basato su esempi comuni italiani
 */
export function suggestFormats(): Array<{
  format: string;
  description: string;
  example: string;
}> {
  const formats = [
    {
      format: '{seq}/{year}',
      description: 'Semplice (1/2025, 2/2025, ...)'
    },
    {
      format: '{prefix}-{year}-{seq:03}',
      description: 'Con prefisso (ACME-2025-001)'
    },
    {
      format: 'FT{year2}{seq:04}',
      description: 'Compatto (FT250001)'
    },
    {
      format: '{year}/{seq:04}',
      description: 'Anno/Numero (2025/0001)'
    },
    {
      format: '{prefix}{year}{month}-{seq:03}',
      description: 'Mensile (ACME202501-001)'
    }
  ];

  return formats.map(f => ({
    ...f,
    example: generateInvoiceNumber({
      prefix: 'ACME',
      format: f.format,
      currentSequence: 1
    }).number
  }));
}

/**
 * Verifica se un numero fattura è valido per un dato anno
 * (utile per evitare duplicati cross-anno)
 */
export function isInvoiceNumberForYear(
  invoiceNumber: string,
  year: number
): boolean {
  const extractedYear = extractYearFromInvoiceNumber(invoiceNumber, '');
  return extractedYear === year;
}
