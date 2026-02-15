/**
 * Calcoli fattura - DETERMINISTICI
 * Nessuna dipendenza esterna, solo logica pura
 */

import { InvoiceLineItem, InvoiceTotals, RegimeFiscale, NaturaIVA } from './types';
import Decimal from 'decimal.js';

// Configura Decimal.js per precisione finanziaria
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export interface CalculationParams {
  lineItems: Omit<InvoiceLineItem, 'lineTotal'>[];
  regimeFiscale: RegimeFiscale;
  cassaPrevAliquota?: number;    // es. 4
  ritenutaAliquota?: number;     // es. 20
  globalDiscountPercent?: number;
  globalDiscountAmount?: number;
}

export interface CalculationResult {
  lineItems: InvoiceLineItem[];
  totals: InvoiceTotals;
}

/**
 * Calcola il totale di una singola riga
 */
export function calculateLineTotal(item: Omit<InvoiceLineItem, 'lineTotal'>): number {
  const gross = new Decimal(item.quantity).times(item.unitPrice);

  let discount = new Decimal(item.discountAmount ?? 0);
  if (item.discountPercent) {
    discount = discount.plus(gross.times(item.discountPercent).dividedBy(100));
  }

  return gross.minus(discount).toDecimalPlaces(2).toNumber();
}

/**
 * Calcola tutti i totali della fattura
 */
export function calculateInvoiceTotals(params: CalculationParams): CalculationResult {
  const {
    lineItems: inputItems,
    regimeFiscale,
    cassaPrevAliquota = 0,
    ritenutaAliquota = 0,
    globalDiscountPercent = 0,
    globalDiscountAmount = 0
  } = params;

  // 1. Calcola totale righe
  const lineItems: InvoiceLineItem[] = inputItems.map((item, index) => ({
    ...item,
    lineNumber: item.lineNumber ?? index + 1,
    lineTotal: calculateLineTotal(item)
  }));

  // 2. Subtotal (somma righe)
  const subtotal = lineItems.reduce(
    (sum, item) => sum.plus(item.lineTotal),
    new Decimal(0)
  );

  // 3. Sconto globale
  let discountAmount = new Decimal(globalDiscountAmount);
  if (globalDiscountPercent > 0) {
    discountAmount = discountAmount.plus(
      subtotal.times(globalDiscountPercent).dividedBy(100)
    );
  }
  discountAmount = discountAmount.toDecimalPlaces(2);

  // 4. Imponibile (taxable amount)
  const taxableAmount = subtotal.minus(discountAmount).toDecimalPlaces(2);

  // 5. Cassa previdenziale (calcolata sull'imponibile)
  const cassaAmount = taxableAmount
    .times(cassaPrevAliquota)
    .dividedBy(100)
    .toDecimalPlaces(2);

  // 6. Base per IVA = imponibile + cassa
  const vatBase = taxableAmount.plus(cassaAmount);

  // 7. Calcola IVA
  let vatAmount = new Decimal(0);

  if (regimeFiscale === 'RF01') {
    // Regime ordinario: calcola IVA per aliquota
    const vatByRate = groupLinesByVatRate(lineItems);

    for (const [rate, amount] of Object.entries(vatByRate)) {
      const rateDecimal = new Decimal(rate);
      if (rateDecimal.greaterThan(0)) {
        // Proporzione dell'imponibile per questa aliquota
        const proportion = new Decimal(amount).dividedBy(subtotal);
        const baseForRate = vatBase.times(proportion);
        vatAmount = vatAmount.plus(
          baseForRate.times(rateDecimal).dividedBy(100)
        );
      }
    }
    vatAmount = vatAmount.toDecimalPlaces(2);
  }
  // RF19 (forfettario): IVA = 0

  // 8. Totale documento
  const total = vatBase.plus(vatAmount).toDecimalPlaces(2);

  // 9. Marca da bollo
  // Obbligatoria se esente IVA e totale > €77.47
  const isExempt = regimeFiscale === 'RF19' ||
    lineItems.every(l => l.vatRate === 0);
  const bolloAmount = isExempt && total.greaterThan(77.47)
    ? new Decimal(2)
    : new Decimal(0);

  // 10. Ritenuta d'acconto (sull'imponibile, NON sulla cassa)
  const ritenutaAmount = taxableAmount
    .times(ritenutaAliquota)
    .dividedBy(100)
    .toDecimalPlaces(2);

  // 11. Netto a pagare
  const netToPay = total
    .plus(bolloAmount)
    .minus(ritenutaAmount)
    .toDecimalPlaces(2);

  return {
    lineItems,
    totals: {
      subtotal: subtotal.toDecimalPlaces(2).toNumber(),
      discountAmount: discountAmount.toNumber(),
      taxableAmount: taxableAmount.toNumber(),
      vatAmount: vatAmount.toNumber(),
      cassaAmount: cassaAmount.toNumber(),
      bolloAmount: bolloAmount.toNumber(),
      total: total.toNumber(),
      ritenutaAmount: ritenutaAmount.toNumber(),
      netToPay: netToPay.toNumber(),
    }
  };
}

/**
 * Raggruppa le righe per aliquota IVA
 */
function groupLinesByVatRate(items: InvoiceLineItem[]): Record<string, number> {
  return items.reduce((acc, item) => {
    const rate = item.vatRate.toString();
    acc[rate] = (acc[rate] || 0) + item.lineTotal;
    return acc;
  }, {} as Record<string, number>);
}

/**
 * Determina la natura IVA corretta per regime forfettario
 */
export function getNaturaForForfettario(): NaturaIVA {
  return 'N2.2'; // Non soggette - altri casi
}

/**
 * Verifica se è necessario il bollo
 */
export function requiresBollo(
  regimeFiscale: RegimeFiscale,
  total: number,
  lineItems: InvoiceLineItem[]
): boolean {
  const isExempt = regimeFiscale === 'RF19' ||
    lineItems.every(l => l.vatRate === 0);
  return isExempt && total > 77.47;
}

/**
 * Calcola il totale IVA per una specifica aliquota
 */
export function calculateVatForRate(
  lineItems: InvoiceLineItem[],
  vatRate: number
): number {
  const itemsForRate = lineItems.filter(l => l.vatRate === vatRate);
  const baseAmount = itemsForRate.reduce((sum, l) => sum + l.lineTotal, 0);
  return new Decimal(baseAmount)
    .times(vatRate)
    .dividedBy(100)
    .toDecimalPlaces(2)
    .toNumber();
}

/**
 * Ottiene le aliquote IVA uniche presenti nelle righe
 */
export function getUniqueVatRates(lineItems: InvoiceLineItem[]): number[] {
  return [...new Set(lineItems.map(l => l.vatRate))].sort((a, b) => b - a);
}

/**
 * Formatta un importo per visualizzazione (locale italiano)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
}

/**
 * Formatta un importo per XML FatturaPA (2 decimali, punto come separatore)
 */
export function formatAmountForXml(amount: number): string {
  return new Decimal(amount).toDecimalPlaces(2).toFixed(2);
}

/**
 * Formatta una quantità per XML FatturaPA
 */
export function formatQuantityForXml(quantity: number): string {
  // Rimuove zeri finali non significativi
  return new Decimal(quantity)
    .toDecimalPlaces(4)
    .toString()
    .replace(/\.?0+$/, '') || '0';
}
