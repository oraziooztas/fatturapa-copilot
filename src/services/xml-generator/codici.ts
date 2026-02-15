/**
 * Codici fissi per FatturaPA
 * Riferimento: https://www.fatturapa.gov.it/
 */

// Regimi fiscali
export const REGIMI_FISCALI = {
  RF01: 'Regime ordinario',
  RF02: 'Regime dei contribuenti minimi (art. 1,c.96-117, L. 244/2007)',
  RF04: 'Agricoltura e attività connesse e pesca (artt. 34 e 34-bis, D.P.R. 633/1972)',
  RF05: 'Vendita sali e tabacchi (art. 74, c.1, D.P.R. 633/1972)',
  RF06: 'Commercio dei fiammiferi (art. 74, c.1, D.P.R. 633/1972)',
  RF07: 'Editoria (art. 74, c.1, D.P.R. 633/1972)',
  RF08: 'Gestione di servizi di telefonia pubblica (art. 74, c.1, D.P.R. 633/1972)',
  RF09: 'Rivendita di documenti di trasporto pubblico e di sosta (art. 74, c.1, D.P.R. 633/1972)',
  RF10: 'Intrattenimenti, giochi e altre attività di cui alla tariffa allegata al D.P.R. 640/72',
  RF11: 'Agenzie di viaggi e turismo (art. 74-ter, D.P.R. 633/1972)',
  RF12: 'Agriturismo (art. 5, c.2, L. 413/1991)',
  RF13: 'Vendite a domicilio (art. 25-bis, c.6, D.P.R. 600/1973)',
  RF14: 'Rivendita di beni usati, di oggetti d\'arte, d\'antiquariato o da collezione',
  RF15: 'Agenzie di vendite all\'asta di oggetti d\'arte, antiquariato o da collezione',
  RF16: 'IVA per cassa P.A. (art. 6, c.5, D.P.R. 633/1972)',
  RF17: 'IVA per cassa (art. 32-bis, D.L. 83/2012)',
  RF18: 'Altro',
  RF19: 'Regime forfettario'
} as const;

// Tipi documento
export const TIPI_DOCUMENTO = {
  TD01: 'Fattura',
  TD02: 'Acconto/Anticipo su fattura',
  TD03: 'Acconto/Anticipo su parcella',
  TD04: 'Nota di Credito',
  TD05: 'Nota di Debito',
  TD06: 'Parcella',
  TD16: 'Integrazione fattura reverse charge interno',
  TD17: 'Integrazione/autofattura per acquisto servizi dall\'estero',
  TD18: 'Integrazione per acquisto di beni intracomunitari',
  TD19: 'Integrazione/autofattura per acquisto di beni ex art.17 c.2 DPR 633/72',
  TD20: 'Autofattura per regolarizzazione e integrazione delle fatture',
  TD21: 'Autofattura per splafonamento',
  TD22: 'Estrazione beni da Deposito IVA',
  TD23: 'Estrazione beni da Deposito IVA con versamento dell\'IVA',
  TD24: 'Fattura differita di cui all\'art. 21, comma 4, lett. a)',
  TD25: 'Fattura differita di cui all\'art. 21, comma 4, terzo periodo lett. b)',
  TD26: 'Cessione di beni ammortizzabili e per passaggi interni',
  TD27: 'Fattura per autoconsumo o per cessioni gratuite senza rivalsa',
  TD28: 'Acquisti da San Marino con IVA (fattura cartacea)'
} as const;

// Nature IVA (per esenzioni)
export const NATURE_IVA = {
  N1: 'escluse ex art. 15 del D.P.R. 633/1972',
  'N2.1': 'non soggette ad IVA ai sensi degli artt. da 7 a 7-septies del D.P.R. 633/1972',
  'N2.2': 'non soggette - altri casi',
  'N3.1': 'non imponibili - esportazioni',
  'N3.2': 'non imponibili - cessioni intracomunitarie',
  'N3.3': 'non imponibili - cessioni verso San Marino',
  'N3.4': 'non imponibili - operazioni assimilate alle cessioni all\'esportazione',
  'N3.5': 'non imponibili - a seguito di dichiarazioni d\'intento',
  'N3.6': 'non imponibili - altre operazioni che non concorrono alla formazione del plafond',
  N4: 'esenti',
  N5: 'regime del margine / IVA non esposta in fattura',
  'N6.1': 'inversione contabile - cessione di rottami e altri materiali di recupero',
  'N6.2': 'inversione contabile - cessione di oro e argento ai sensi della legge 7/2000',
  'N6.3': 'inversione contabile - subappalto nel settore edile',
  'N6.4': 'inversione contabile - cessione di fabbricati',
  'N6.5': 'inversione contabile - cessione di telefoni cellulari',
  'N6.6': 'inversione contabile - cessione di prodotti elettronici',
  'N6.7': 'inversione contabile - prestazioni comparto edile e settori connessi',
  'N6.8': 'inversione contabile - operazioni settore energetico',
  'N6.9': 'inversione contabile - altri casi',
  N7: 'IVA assolta in altro stato UE (prestazione di servizi di telecomunicazioni, tele-radiodiffusione ed elettronici)'
} as const;

// Modalità pagamento
export const MODALITA_PAGAMENTO = {
  MP01: 'Contanti',
  MP02: 'Assegno',
  MP03: 'Assegno circolare',
  MP04: 'Contanti presso Tesoreria',
  MP05: 'Bonifico',
  MP06: 'Vaglia cambiario',
  MP07: 'Bollettino bancario',
  MP08: 'Carta di pagamento',
  MP09: 'RID',
  MP10: 'RID utenze',
  MP11: 'RID veloce',
  MP12: 'RIBA',
  MP13: 'MAV',
  MP14: 'Quietanza erario',
  MP15: 'Giroconto su conti di contabilità speciale',
  MP16: 'Domiciliazione bancaria',
  MP17: 'Domiciliazione postale',
  MP18: 'Bollettino di c/c postale',
  MP19: 'SEPA Direct Debit',
  MP20: 'SEPA Direct Debit CORE',
  MP21: 'SEPA Direct Debit B2B',
  MP22: 'Trattenuta su somme già riscosse',
  MP23: 'PagoPA'
} as const;

// Condizioni pagamento
export const CONDIZIONI_PAGAMENTO = {
  TP01: 'Pagamento a rate',
  TP02: 'Pagamento completo',
  TP03: 'Anticipo'
} as const;

// Tipi cassa previdenziale
export const TIPI_CASSA = {
  TC01: 'Cassa nazionale previdenza e assistenza avvocati e procuratori legali',
  TC02: 'Cassa previdenza dottori commercialisti',
  TC03: 'Cassa previdenza e assistenza geometri',
  TC04: 'Cassa nazionale previdenza e assistenza ingegneri e architetti liberi professionisti',
  TC05: 'Cassa nazionale del notariato',
  TC06: 'Cassa nazionale previdenza e assistenza ragionieri e periti commerciali',
  TC07: 'Ente nazionale assistenza agenti e rappresentanti di commercio (ENASARCO)',
  TC08: 'Ente nazionale previdenza e assistenza consulenti del lavoro (ENPACL)',
  TC09: 'Ente nazionale previdenza e assistenza medici (ENPAM)',
  TC10: 'Ente nazionale previdenza e assistenza farmacisti (ENPAF)',
  TC11: 'Ente nazionale previdenza e assistenza veterinari (ENPAV)',
  TC12: 'Ente nazionale previdenza e assistenza impiegati dell\'agricoltura (ENPAIA)',
  TC13: 'Fondo previdenza impiegati imprese di spedizione e agenzie marittime',
  TC14: 'Istituto nazionale previdenza giornalisti italiani (INPGI)',
  TC15: 'Opera nazionale assistenza orfani sanitari italiani (ONAOSI)',
  TC16: 'Cassa autonoma assistenza integrativa giornalisti italiani (CASAGIT)',
  TC17: 'Ente previdenza periti industriali e periti industriali laureati (EPPI)',
  TC18: 'Ente previdenza e assistenza pluricategoriale (EPAP)',
  TC19: 'Ente nazionale previdenza e assistenza biologi (ENPAB)',
  TC20: 'Ente nazionale previdenza e assistenza professione infermieristica (ENPAPI)',
  TC21: 'Ente nazionale previdenza e assistenza psicologi (ENPAP)',
  TC22: 'INPS'
} as const;

// Tipi ritenuta
export const TIPI_RITENUTA = {
  RT01: 'Ritenuta persone fisiche',
  RT02: 'Ritenuta persone giuridiche',
  RT03: 'Contributo INPS',
  RT04: 'Contributo ENASARCO',
  RT05: 'Contributo ENPAM',
  RT06: 'Altro contributo previdenziale'
} as const;

// Causali ritenuta (per pagamento)
export const CAUSALI_PAGAMENTO = {
  A: 'Prestazioni di lavoro autonomo rientranti nell\'esercizio di arte o professione abituale',
  B: 'Utilizzazione economica di opere dell\'ingegno, brevetti industriali e simili',
  C: 'Utili derivanti da contratti di associazione in partecipazione',
  D: 'Utili spettanti ai soci promotori ed ai soci fondatori delle società di capitali',
  E: 'Levata di protesti cambiari da parte dei segretari comunali',
  G: 'Indennità corrisposte per la cessazione di attività sportiva professionale',
  H: 'Indennità corrisposte per la cessazione dei rapporti di agenzia',
  I: 'Indennità corrisposte per la cessazione da funzioni notarili',
  J: 'Compensi corrisposti ai raccoglitori occasionali di tartufi',
  K: 'Assegni di servizio civile',
  L: 'Redditi derivanti dall\'utilizzazione economica di opere dell\'ingegno',
  L1: 'Redditi derivanti dall\'utilizzazione economica di opere dell\'ingegno (regime forfettario)',
  M: 'Prestazioni di lavoro autonomo non esercitate abitualmente',
  M1: 'Prestazioni di lavoro autonomo non esercitate abitualmente (regime forfettario)',
  M2: 'Prestazioni di lavoro autonomo non esercitate abitualmente per le quali è prevista deduzione forfetaria',
  N: 'Indennità di trasferta, rimborso forfetario spese',
  O: 'Prestazioni di lavoro autonomo non esercitate abitualmente per le quali non è prevista deduzione',
  O1: 'Prestazioni di lavoro autonomo non esercitate abitualmente (regime forfettario)',
  P: 'Compensi corrisposti a terzi per prestazioni direttamente afferenti all\'attività letteraria',
  Q: 'Provvigioni corrisposte ad agente o rappresentante di commercio monomandatario',
  R: 'Provvigioni corrisposte ad agente o rappresentante di commercio plurimandatario',
  S: 'Provvigioni corrisposte a commissionario',
  T: 'Provvigioni corrisposte a mediatore',
  U: 'Provvigioni corrisposte a procacciatore di affari',
  V: 'Provvigioni corrisposte a incaricato per le vendite a domicilio',
  V1: 'Redditi derivanti da attività commerciali non esercitate abitualmente',
  V2: 'Redditi derivanti dalle prestazioni non esercitate abitualmente rese dagli incaricati alle vendite a domicilio',
  W: 'Corrispettivi erogati nel 2021 per prestazioni relative a contratti d\'appalto',
  X: 'Canoni corrisposti nel 2004 da società o enti residenti',
  Y: 'Canoni corrisposti dal 1° gennaio 2005 al 31 dicembre 2020',
  ZO: 'Titolo diverso dai precedenti'
} as const;

// Esigibilità IVA
export const ESIGIBILITA_IVA = {
  I: 'IVA ad esigibilità immediata',
  D: 'IVA ad esigibilità differita',
  S: 'Scissione dei pagamenti'
} as const;

// Aliquote IVA standard
export const ALIQUOTE_IVA = [
  { rate: 22, description: 'Aliquota ordinaria' },
  { rate: 10, description: 'Aliquota ridotta' },
  { rate: 5, description: 'Aliquota super-ridotta' },
  { rate: 4, description: 'Aliquota minima' },
  { rate: 0, description: 'Esente/Escluso (richiede Natura)' }
] as const;

// Province italiane
export const PROVINCE_ITALIANE = [
  'AG', 'AL', 'AN', 'AO', 'AR', 'AP', 'AT', 'AV', 'BA', 'BT', 'BL', 'BN', 'BG',
  'BI', 'BO', 'BZ', 'BS', 'BR', 'CA', 'CL', 'CB', 'CE', 'CT', 'CZ', 'CH', 'CO',
  'CS', 'CR', 'KR', 'CN', 'EN', 'FM', 'FE', 'FI', 'FG', 'FC', 'FR', 'GE', 'GO',
  'GR', 'IM', 'IS', 'SP', 'AQ', 'LT', 'LE', 'LC', 'LI', 'LO', 'LU', 'MC', 'MN',
  'MS', 'MT', 'ME', 'MI', 'MO', 'MB', 'NA', 'NO', 'NU', 'OR', 'PD', 'PA', 'PR',
  'PV', 'PG', 'PU', 'PE', 'PC', 'PI', 'PT', 'PN', 'PZ', 'PO', 'RG', 'RA', 'RC',
  'RE', 'RI', 'RN', 'RM', 'RO', 'SA', 'SS', 'SV', 'SI', 'SR', 'SO', 'SU', 'TA',
  'TE', 'TR', 'TO', 'TP', 'TN', 'TV', 'TS', 'UD', 'VA', 'VE', 'VB', 'VC', 'VR',
  'VV', 'VI', 'VT'
] as const;
