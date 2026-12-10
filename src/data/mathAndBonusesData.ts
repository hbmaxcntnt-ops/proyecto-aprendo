export interface MathWordProblem {
  id: string;
  context: string;
  question: string;
  answer: number;
  unit: string;
  hint: string;
}

export const MATH_WORD_PROBLEMS: MathWordProblem[] = [
  {
    id: 'prob_cafe',
    context: 'Finca cafetera',
    question: 'En una finca recogieron 48 sacos de café por la mañana y 35 sacos por la tarde. ¿Cuántos sacos recogieron en total?',
    answer: 83,
    unit: 'sacos',
    hint: 'Suma 48 + 35.',
  },
  {
    id: 'prob_panaderia',
    context: 'Panadería de don Pedro',
    question: 'Don Pedro horneó 120 pandebonos y vendió 74 durante el desayuno. ¿Cuántos pandebonos le quedan?',
    answer: 46,
    unit: 'pandebonos',
    hint: 'Resta 120 − 74.',
  },
  {
    id: 'prob_bus',
    context: 'Ruta escolar',
    question: 'Cada bus escolar lleva 9 estudiantes por fila y hay 6 filas llenas. ¿Cuántos estudiantes viajan en el bus?',
    answer: 54,
    unit: 'estudiantes',
    hint: 'Multiplica 9 × 6.',
  },
  {
    id: 'prob_dulces',
    context: 'Fiesta de cumpleaños',
    question: 'Sara quiere repartir 36 dulces en partes iguales entre 4 bolsas sorpresa. ¿Cuántos dulces van en cada bolsa?',
    answer: 9,
    unit: 'dulces',
    hint: 'Divide 36 ÷ 4.',
  },
  {
    id: 'prob_auditorio',
    context: 'Auditorio del colegio',
    question: 'En un auditorio hay 8 filas con 12 sillas cada una. ¿Cuántas sillas hay en total?',
    answer: 96,
    unit: 'sillas',
    hint: 'Multiplica 8 × 12.',
  },
  {
    id: 'prob_estadio',
    context: 'Estadio de fútbol',
    question: 'A la tribuna norte entraron 245 personas y luego llegaron 130 más. ¿Cuántas personas hay ahora en la tribuna?',
    answer: 375,
    unit: 'personas',
    hint: 'Suma 245 + 130.',
  },
];

export interface StoreItem {
  id: string;
  name: string;
  priceCop: number;
  category: string;
}

export const DON_PEDRO_STORE_ITEMS: StoreItem[] = [
  { id: 'item_arepa', name: 'Arepa con queso', priceCop: 2500, category: 'Comida' },
  { id: 'item_jugo', name: 'Jugo de mango', priceCop: 1800, category: 'Bebida' },
  { id: 'item_cuaderno', name: 'Cuaderno cuadriculado', priceCop: 4500, category: 'Papelería' },
  { id: 'item_lapiz', name: 'Caja de colores', priceCop: 7000, category: 'Papelería' },
  { id: 'item_pelota', name: 'Pelota saltarina', priceCop: 12000, category: 'Juguete' },
  { id: 'item_pan', name: 'Bolsa de pandebonos', priceCop: 3200, category: 'Panadería' },
];

export interface CopCurrency {
  value: number;
  label: string;
  kind: 'coin' | 'bill';
  accentClass: string;
}

export const COLOMBIAN_CURRENCY: CopCurrency[] = [
  { value: 100, label: '$100', kind: 'coin', accentClass: 'bg-amber-100 border-amber-500 text-amber-950' },
  { value: 200, label: '$200', kind: 'coin', accentClass: 'bg-slate-200 border-slate-500 text-slate-900' },
  { value: 500, label: '$500', kind: 'coin', accentClass: 'bg-yellow-200 border-yellow-600 text-yellow-950' },
  { value: 1000, label: '$1.000', kind: 'coin', accentClass: 'bg-amber-200 border-amber-700 text-amber-950' },
  { value: 2000, label: '$2.000', kind: 'bill', accentClass: 'bg-sky-100 border-sky-600 text-sky-950' },
  { value: 5000, label: '$5.000', kind: 'bill', accentClass: 'bg-amber-100 border-amber-700 text-amber-950' },
  { value: 10000, label: '$10.000', kind: 'bill', accentClass: 'bg-rose-100 border-rose-600 text-rose-950' },
  { value: 20000, label: '$20.000', kind: 'bill', accentClass: 'bg-orange-100 border-orange-600 text-orange-950' },
  { value: 50000, label: '$50.000', kind: 'bill', accentClass: 'bg-violet-100 border-violet-600 text-violet-950' },
];

export function formatCop(amount: number): string {
  return '$' + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export type UnoColor = 'red' | 'blue' | 'green' | 'yellow' | 'wild';
export type UnoCardKind = 'operation' | 'draw2' | 'skip' | 'reverse' | 'wild';

export interface UnoCard {
  id: string;
  color: UnoColor;
  kind: UnoCardKind;
  expression: string;
  result: number | null;
  operationSymbol: '+' | '−' | '×' | '÷' | '★';
}

const OP_EXPRESSIONS: Record<Exclude<UnoColor, 'wild'>, [string, string][]> = {
  // 2 sets of answers 0..9 = 20 cards per color
  red: [
    ['0 + 0', '0 + 0'],
    ['1 + 0', '0 + 1'],
    ['1 + 1', '2 + 0'],
    ['2 + 1', '1 + 2'],
    ['2 + 2', '3 + 1'],
    ['3 + 2', '4 + 1'],
    ['3 + 3', '4 + 2'],
    ['4 + 3', '5 + 2'],
    ['4 + 4', '5 + 3'],
    ['5 + 4', '6 + 3'],
  ],
  blue: [
    ['5 − 5', '9 − 9'],
    ['4 − 3', '7 − 6'],
    ['6 − 4', '8 − 6'],
    ['7 − 4', '9 − 6'],
    ['8 − 4', '9 − 5'],
    ['8 − 3', '9 − 4'],
    ['9 − 3', '10 − 4'],
    ['10 − 3', '9 − 2'],
    ['10 − 2', '12 − 4'],
    ['10 − 1', '12 − 3'],
  ],
  green: [
    ['0 × 5', '3 × 0'],
    ['1 × 1', '1 × 1'],
    ['2 × 1', '1 × 2'],
    ['3 × 1', '1 × 3'],
    ['2 × 2', '4 × 1'],
    ['5 × 1', '1 × 5'],
    ['2 × 3', '3 × 2'],
    ['7 × 1', '1 × 7'],
    ['2 × 4', '4 × 2'],
    ['3 × 3', '9 × 1'],
  ],
  yellow: [
    ['0 ÷ 2', '0 ÷ 5'],
    ['4 ÷ 4', '6 ÷ 6'],
    ['4 ÷ 2', '8 ÷ 4'],
    ['6 ÷ 2', '9 ÷ 3'],
    ['8 ÷ 2', '12 ÷ 3'],
    ['10 ÷ 2', '15 ÷ 3'],
    ['12 ÷ 2', '18 ÷ 3'],
    ['14 ÷ 2', '21 ÷ 3'],
    ['16 ÷ 2', '24 ÷ 3'],
    ['18 ÷ 2', '27 ÷ 3'],
  ],
};

export function createOfficialUnoDeck(): UnoCard[] {
  const deck: UnoCard[] = [];
  const colors: { color: Exclude<UnoColor, 'wild'>; op: '+' | '−' | '×' | '÷' }[] = [
    { color: 'red', op: '+' },
    { color: 'blue', op: '−' },
    { color: 'green', op: '×' },
    { color: 'yellow', op: '÷' },
  ];

  for (const { color, op } of colors) {
    const sets = OP_EXPRESSIONS[color];
    for (let ans = 0; ans <= 9; ans++) {
      const [exprA, exprB] = sets[ans];
      deck.push({
        id: `${color}_op_${ans}_a`,
        color,
        kind: 'operation',
        expression: exprA,
        result: ans,
        operationSymbol: op,
      });
      deck.push({
        id: `${color}_op_${ans}_b`,
        color,
        kind: 'operation',
        expression: exprB,
        result: ans,
        operationSymbol: op,
      });
    }

    for (let k = 1; k <= 2; k++) {
      deck.push({
        id: `${color}_draw2_${k}`,
        color,
        kind: 'draw2',
        expression: '+2',
        result: null,
        operationSymbol: op,
      });
      deck.push({
        id: `${color}_skip_${k}`,
        color,
        kind: 'skip',
        expression: 'Salta',
        result: null,
        operationSymbol: op,
      });
      deck.push({
        id: `${color}_rev_${k}`,
        color,
        kind: 'reverse',
        expression: 'Reversa',
        result: null,
        operationSymbol: op,
      });
    }
  }

  for (let w = 1; w <= 4; w++) {
    deck.push({
      id: `wild_${w}`,
      color: 'wild',
      kind: 'wild',
      expression: 'Comodín',
      result: null,
      operationSymbol: '★',
    });
  }

  return deck;
}
