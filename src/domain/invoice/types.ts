/**
 * Domain types per fattura - QUESTI SONO LA SOURCE OF TRUTH
 * Il DB e XML devono conformarsi a questi tipi
 */

export type RegimeFiscale = 'RF01' | 'RF19';
export type TipoDocumento = 'TD01' | 'TD04' | 'TD24';
export type ClientType = 'B2B' | 'B2C' | 'PA';
export type InvoiceStatus = 'draft' | 'exported';

// Codici natura IVA (quando aliquota = 0)
export type NaturaIVA =
  | 'N1'    // escluse ex art. 15
  | 'N2.1'  // non soggette - artt. 7-7septies
  | 'N2.2'  // non soggette - altri casi (FORFETTARI)
  | 'N3.1'  // non imponibili - esportazioni
  | 'N3.2'  // non imponibili - cessioni intracomunitarie
  | 'N3.3'  // non imponibili - cessioni verso San Marino
  | 'N3.4'  // non imponibili - operazioni assimilate
  | 'N3.5'  // non imponibili - dichiarazione intento
  | 'N3.6'  // non imponibili - altre operazioni
  | 'N4'    // esenti
  | 'N5'    // regime del margine / IVA non esposta
  | 'N6.1'  // inversione contabile - cessione rottami
  | 'N6.2'  // inversione contabile - cessione oro/argento
  | 'N6.3'  // inversione contabile - subappalto edilizia
  | 'N6.4'  // inversione contabile - cessione fabbricati
  | 'N6.5'  // inversione contabile - cessione telefoni
  | 'N6.6'  // inversione contabile - cessione prodotti elettronici
  | 'N6.7'  // inversione contabile - prestazioni comparto edile
  | 'N6.8'  // inversione contabile - operazioni settore energetico
  | 'N6.9'  // inversione contabile - altri casi
  | 'N7';   // IVA assolta in altro Stato UE

// Codici cassa previdenziale
export type CassaPrevidenzialeTipo =
  | 'TC01'  // Cassa nazionale previdenza e assistenza avvocati e procuratori legali
  | 'TC02'  // Cassa previdenza dottori commercialisti
  | 'TC03'  // Cassa previdenza e assistenza geometri
  | 'TC04'  // Cassa nazionale previdenza e assistenza ingegneri e architetti liberi professionisti
  | 'TC05'  // Cassa nazionale del notariato
  | 'TC06'  // Cassa nazionale previdenza e assistenza ragionieri e periti commerciali
  | 'TC07'  // Ente nazionale assistenza agenti e rappresentanti di commercio (ENASARCO)
  | 'TC08'  // Ente nazionale previdenza e assistenza consulenti del lavoro (ENPACL)
  | 'TC09'  // Ente nazionale previdenza e assistenza medici (ENPAM)
  | 'TC10'  // Ente nazionale previdenza e assistenza farmacisti (ENPAF)
  | 'TC11'  // Ente nazionale previdenza e assistenza veterinari (ENPAV)
  | 'TC12'  // Ente nazionale previdenza e assistenza impiegati dell'agricoltura (ENPAIA)
  | 'TC13'  // Fondo previdenza impiegati imprese di spedizione e agenzie marittime
  | 'TC14'  // Istituto nazionale previdenza giornalisti italiani (INPGI)
  | 'TC15'  // Opera nazionale assistenza orfani sanitari italiani (ONAOSI)
  | 'TC16'  // Cassa autonoma assistenza integrativa giornalisti italiani (CASAGIT)
  | 'TC17'  // Ente previdenza periti industriali e periti industriali laureati (EPPI)
  | 'TC18'  // Ente previdenza e assistenza pluricategoriale (EPAP)
  | 'TC19'  // Ente nazionale previdenza e assistenza biologi (ENPAB)
  | 'TC20'  // Ente nazionale previdenza e assistenza professione infermieristica (ENPAPI)
  | 'TC21'  // Ente nazionale previdenza e assistenza psicologi (ENPAP)
  | 'TC22'; // INPS (gestione separata)

// Codici modalità pagamento
export type ModalitaPagamento =
  | 'MP01'  // contanti
  | 'MP02'  // assegno
  | 'MP03'  // assegno circolare
  | 'MP04'  // contanti presso Tesoreria
  | 'MP05'  // bonifico
  | 'MP06'  // vaglia cambiario
  | 'MP07'  // bollettino bancario
  | 'MP08'  // carta di pagamento
  | 'MP09'  // RID
  | 'MP10'  // RID utenze
  | 'MP11'  // RID veloce
  | 'MP12'  // RIBA
  | 'MP13'  // MAV
  | 'MP14'  // quietanza erario
  | 'MP15'  // giroconto su conti di contabilità speciale
  | 'MP16'  // domiciliazione bancaria
  | 'MP17'  // domiciliazione postale
  | 'MP18'  // bollettino di c/c postale
  | 'MP19'  // SEPA Direct Debit
  | 'MP20'  // SEPA Direct Debit CORE
  | 'MP21'  // SEPA Direct Debit B2B
  | 'MP22'  // Trattenuta su somme già riscosse
  | 'MP23'; // PagoPA

// Condizioni pagamento
export type CondizioniPagamento =
  | 'TP01'  // pagamento a rate
  | 'TP02'  // pagamento completo
  | 'TP03'; // anticipo

// Tipo ritenuta
export type TipoRitenuta =
  | 'RT01'  // ritenuta persone fisiche
  | 'RT02'  // ritenuta persone giuridiche
  | 'RT03'  // contributo INPS
  | 'RT04'  // contributo ENASARCO
  | 'RT05'  // contributo ENPAM
  | 'RT06'; // altro contributo previdenziale

// === Domain Entities ===

export interface InvoiceLineItem {
  id?: string;
  lineNumber: number;
  description: string;
  quantity: number;
  unitPrice: number;
  unit?: string;
  vatRate: number;       // 22, 10, 4, 0
  vatNature?: NaturaIVA; // obbligatorio se vatRate = 0
  discountPercent?: number;
  discountAmount?: number;
  lineTotal: number;
}

export interface InvoiceTotals {
  subtotal: number;        // Somma righe (dopo sconti riga)
  discountAmount: number;  // Sconto globale applicato
  taxableAmount: number;   // Imponibile (subtotal - discount)
  vatAmount: number;       // IVA totale
  cassaAmount: number;     // Contributo cassa previdenziale
  bolloAmount: number;     // Marca da bollo (€2 se esente e >77.47)
  total: number;           // Totale documento
  ritenutaAmount: number;  // Ritenuta d'acconto
  netToPay: number;        // Netto a pagare
}

export interface Invoice {
  id?: string;
  organizationId: string;
  clientId: string;

  invoiceNumber: string;
  invoiceDate: Date;
  dueDate?: Date;

  tipoDocumento: TipoDocumento;
  status: InvoiceStatus;

  paymentMethod: ModalitaPagamento;
  paymentTerms: CondizioniPagamento;

  cigCode?: string;
  cupCode?: string;

  globalDiscountPercent?: number;
  globalDiscountAmount?: number;

  lineItems: InvoiceLineItem[];
  totals: InvoiceTotals;

  notes?: string;

  xmlContent?: string;
  xmlFilename?: string;
  exportedAt?: Date;

  createdById: string;
  updatedById?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InvoiceCreateInput {
  clientId: string;
  invoiceDate: Date;
  dueDate?: Date;
  tipoDocumento?: TipoDocumento;
  paymentMethod?: ModalitaPagamento;
  paymentTerms?: CondizioniPagamento;
  cigCode?: string;
  cupCode?: string;
  globalDiscountPercent?: number;
  globalDiscountAmount?: number;
  lineItems: Omit<InvoiceLineItem, 'id' | 'lineTotal'>[];
  notes?: string;
}

export interface InvoiceUpdateInput extends Partial<InvoiceCreateInput> {
  id: string;
}
