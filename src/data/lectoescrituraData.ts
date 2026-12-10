import { PictureKey } from '../components/MascotSvg';

export interface TraceTemplate {
  id: string;
  label: string;
  category: 'trazo' | 'vocal' | 'letra';
  hint: string;
  guideText?: string;
  svgPath?: string;
  startPoint: { x: number; y: number };
}

export const TRACE_TEMPLATES: TraceTemplate[] = [
  {
    id: 'trazo_recto',
    label: 'Línea recta',
    category: 'trazo',
    hint: 'Empieza en el punto verde y sigue la línea sin salirte.',
    svgPath: 'M 70 150 L 430 150',
    startPoint: { x: 70, y: 150 },
  },
  {
    id: 'trazo_zigzag',
    label: 'Montañas en zigzag',
    category: 'trazo',
    hint: 'Sube y baja formando picos de montaña desde el punto verde.',
    svgPath: 'M 60 210 L 140 85 L 220 210 L 300 85 L 380 210 L 440 120',
    startPoint: { x: 60, y: 210 },
  },
  {
    id: 'trazo_ondas',
    label: 'Olas del mar',
    category: 'trazo',
    hint: 'Traza curvas suaves como las olas de la ballena.',
    svgPath: 'M 60 150 Q 115 70 170 150 T 280 150 T 390 150 T 450 150',
    startPoint: { x: 60, y: 150 },
  },
  {
    id: 'trazo_bucles',
    label: 'Vuelo de abeja',
    category: 'trazo',
    hint: 'Sigue el vuelo curvo dando la vuelta en cada lazo.',
    svgPath: 'M 60 180 C 120 60 180 60 150 180 C 120 240 240 240 260 140 C 280 60 360 60 340 180 C 320 240 430 220 450 120',
    startPoint: { x: 60, y: 180 },
  },
  {
    id: 'trazo_circulo',
    label: 'Círculo perfecto',
    category: 'trazo',
    hint: 'Empieza arriba en el punto verde y cierra el círculo.',
    svgPath: 'M 250 55 A 95 95 0 1 0 250.1 55 Z',
    startPoint: { x: 250, y: 55 },
  },
  {
    id: 'vocal_a',
    label: 'Vocal A a',
    category: 'vocal',
    hint: 'Traza la A mayúscula y la a minúscula como en Arepa.',
    guideText: 'A a',
    startPoint: { x: 180, y: 80 },
  },
  {
    id: 'vocal_e',
    label: 'Vocal E e',
    category: 'vocal',
    hint: 'Traza la E mayúscula y la e minúscula como en Estrella.',
    guideText: 'E e',
    startPoint: { x: 145, y: 85 },
  },
  {
    id: 'vocal_i',
    label: 'Vocal I i',
    category: 'vocal',
    hint: 'Traza la I mayúscula y la i minúscula.',
    guideText: 'I i',
    startPoint: { x: 180, y: 85 },
  },
  {
    id: 'vocal_o',
    label: 'Vocal O o',
    category: 'vocal',
    hint: 'Traza la O mayúscula y la o minúscula como en Oso.',
    guideText: 'O o',
    startPoint: { x: 180, y: 80 },
  },
  {
    id: 'vocal_u',
    label: 'Vocal U u',
    category: 'vocal',
    hint: 'Traza la U mayúscula y la u minúscula como en Uvas.',
    guideText: 'U u',
    startPoint: { x: 135, y: 85 },
  },
  {
    id: 'letra_m',
    label: 'Letra M m',
    category: 'letra',
    hint: 'Traza la M de Manzana.',
    guideText: 'M m',
    startPoint: { x: 120, y: 205 },
  },
  {
    id: 'letra_s',
    label: 'Letra S s',
    category: 'letra',
    hint: 'Traza la S de Sol.',
    guideText: 'S s',
    startPoint: { x: 200, y: 85 },
  },
  {
    id: 'letra_n_ene',
    label: 'Letra Ñ ñ',
    category: 'letra',
    hint: 'No olvides el sombrerito de la Ñ.',
    guideText: 'Ñ ñ',
    startPoint: { x: 135, y: 205 },
  },
];

export interface AlphabetEntry {
  letter: string;
  word: string;
  picture: PictureKey;
  vowelStart: boolean;
}

export const ALPHABET_CARDS: AlphabetEntry[] = [
  { letter: 'A', word: 'Arepa', picture: 'arepa', vowelStart: true },
  { letter: 'B', word: 'Ballena', picture: 'ballena', vowelStart: false },
  { letter: 'C', word: 'Casa', picture: 'casa', vowelStart: false },
  { letter: 'D', word: 'Dado', picture: 'dado', vowelStart: false },
  { letter: 'E', word: 'Estrella', picture: 'estrella', vowelStart: true },
  { letter: 'F', word: 'Fresa', picture: 'fresa', vowelStart: false },
  { letter: 'G', word: 'Gato', picture: 'gato', vowelStart: false },
  { letter: 'H', word: 'Helado', picture: 'helado', vowelStart: false },
  { letter: 'I', word: 'Isla y Sol', picture: 'sol', vowelStart: true },
  { letter: 'L', word: 'Luna', picture: 'luna', vowelStart: false },
  { letter: 'M', word: 'Manzana', picture: 'manzana', vowelStart: false },
  { letter: 'N', word: 'Nube', picture: 'nube', vowelStart: false },
  { letter: 'O', word: 'Oso', picture: 'oso', vowelStart: true },
  { letter: 'P', word: 'Pelota', picture: 'pelota', vowelStart: false },
  { letter: 'Q', word: 'Queso', picture: 'queso', vowelStart: false },
  { letter: 'S', word: 'Sol', picture: 'sol', vowelStart: false },
  { letter: 'T', word: 'Tortuga', picture: 'tortuga', vowelStart: false },
  { letter: 'U', word: 'Uvas', picture: 'uvas', vowelStart: true },
  { letter: 'W', word: 'Wafle', picture: 'wafle', vowelStart: false },
  { letter: 'X', word: 'Xilófono', picture: 'xilofono', vowelStart: false },
  { letter: 'Z', word: 'Zapato', picture: 'zapato', vowelStart: false },
];

export interface SyllableFamily {
  consonant: string;
  syllables: string[];
  sampleWords: { word: string; syllables: string[]; picture: PictureKey }[];
}

export const SYLLABLE_FAMILIES: SyllableFamily[] = [
  {
    consonant: 'M',
    syllables: ['ma', 'me', 'mi', 'mo', 'mu'],
    sampleWords: [
      { word: 'manzana', syllables: ['man', 'za', 'na'], picture: 'manzana' },
      { word: 'mesa', syllables: ['me', 'sa'], picture: 'casa' },
    ],
  },
  {
    consonant: 'P',
    syllables: ['pa', 'pe', 'pi', 'po', 'pu'],
    sampleWords: [
      { word: 'pelota', syllables: ['pe', 'lo', 'ta'], picture: 'pelota' },
      { word: 'pato', syllables: ['pa', 'to'], picture: 'pato' },
    ],
  },
  {
    consonant: 'S',
    syllables: ['sa', 'se', 'si', 'so', 'su'],
    sampleWords: [
      { word: 'sol', syllables: ['sol'], picture: 'sol' },
      { word: 'sapo', syllables: ['sa', 'po'], picture: 'tortuga' },
    ],
  },
  {
    consonant: 'L',
    syllables: ['la', 'le', 'li', 'lo', 'lu'],
    sampleWords: [
      { word: 'luna', syllables: ['lu', 'na'], picture: 'luna' },
      { word: 'lápiz', syllables: ['lá', 'piz'], picture: 'lapiz' },
    ],
  },
  {
    consonant: 'T',
    syllables: ['ta', 'te', 'ti', 'to', 'tu'],
    sampleWords: [{ word: 'tortuga', syllables: ['tor', 'tu', 'ga'], picture: 'tortuga' }],
  },
  {
    consonant: 'G',
    syllables: ['ga', 'go', 'gu'],
    sampleWords: [{ word: 'gato', syllables: ['ga', 'to'], picture: 'gato' }],
  },
  {
    consonant: 'C',
    syllables: ['ca', 'co', 'cu'],
    sampleWords: [{ word: 'casa', syllables: ['ca', 'sa'], picture: 'casa' }],
  },
  {
    consonant: 'F',
    syllables: ['fa', 'fe', 'fi', 'fo', 'fu'],
    sampleWords: [{ word: 'fresa', syllables: ['fre', 'sa'], picture: 'fresa' }],
  },
];

export interface WordGameItem {
  id: string;
  word: string;
  syllables: string[];
  missingSyllableIndex: number;
  distractorSyllables: string[];
  picture: PictureKey;
}

export const WORD_GAME_ITEMS: WordGameItem[] = [
  {
    id: 'w_pelota',
    word: 'pelota',
    syllables: ['pe', 'lo', 'ta'],
    missingSyllableIndex: 1,
    distractorSyllables: ['lo', 'ma', 'su', 'ga'],
    picture: 'pelota',
  },
  {
    id: 'w_arepa',
    word: 'arepa',
    syllables: ['a', 're', 'pa'],
    missingSyllableIndex: 2,
    distractorSyllables: ['pa', 'lu', 'to', 'fe'],
    picture: 'arepa',
  },
  {
    id: 'w_luna',
    word: 'luna',
    syllables: ['lu', 'na'],
    missingSyllableIndex: 0,
    distractorSyllables: ['lu', 'sa', 'po', 'ca'],
    picture: 'luna',
  },
  {
    id: 'w_gato',
    word: 'gato',
    syllables: ['ga', 'to'],
    missingSyllableIndex: 0,
    distractorSyllables: ['ga', 'pe', 'mi', 'zo'],
    picture: 'gato',
  },
  {
    id: 'w_queso',
    word: 'queso',
    syllables: ['que', 'so'],
    missingSyllableIndex: 1,
    distractorSyllables: ['so', 'na', 'pi', 'tu'],
    picture: 'queso',
  },
  {
    id: 'w_zapato',
    word: 'zapato',
    syllables: ['za', 'pa', 'to'],
    missingSyllableIndex: 1,
    distractorSyllables: ['pa', 'me', 'fo', 'li'],
    picture: 'zapato',
  },
  {
    id: 'w_carro',
    word: 'carro',
    syllables: ['ca', 'rro'],
    missingSyllableIndex: 0,
    distractorSyllables: ['ca', 'le', 'bo', 'su'],
    picture: 'carro',
  },
  {
    id: 'w_helado',
    word: 'helado',
    syllables: ['he', 'la', 'do'],
    missingSyllableIndex: 1,
    distractorSyllables: ['la', 'pe', 'ru', 'mo'],
    picture: 'helado',
  },
  {
    id: 'w_manzana',
    word: 'manzana',
    syllables: ['man', 'za', 'na'],
    missingSyllableIndex: 1,
    distractorSyllables: ['za', 'po', 'le', 'ti'],
    picture: 'manzana',
  },
  {
    id: 'w_fresa',
    word: 'fresa',
    syllables: ['fre', 'sa'],
    missingSyllableIndex: 0,
    distractorSyllables: ['fre', 'mo', 'pa', 'lu'],
    picture: 'fresa',
  },
  {
    id: 'w_uvas',
    word: 'uvas',
    syllables: ['u', 'vas'],
    missingSyllableIndex: 1,
    distractorSyllables: ['vas', 'to', 'me', 'ri'],
    picture: 'uvas',
  },
  {
    id: 'w_casa',
    word: 'casa',
    syllables: ['ca', 'sa'],
    missingSyllableIndex: 1,
    distractorSyllables: ['sa', 'lo', 'pi', 'ne'],
    picture: 'casa',
  },
  {
    id: 'w_lapiz',
    word: 'lápiz',
    syllables: ['lá', 'piz'],
    missingSyllableIndex: 0,
    distractorSyllables: ['lá', 'su', 'to', 'fe'],
    picture: 'lapiz',
  },
  {
    id: 'w_tortuga',
    word: 'tortuga',
    syllables: ['tor', 'tu', 'ga'],
    missingSyllableIndex: 1,
    distractorSyllables: ['tu', 'ma', 'pe', 'so'],
    picture: 'tortuga',
  },
  {
    id: 'w_ballena',
    word: 'ballena',
    syllables: ['ba', 'lle', 'na'],
    missingSyllableIndex: 1,
    distractorSyllables: ['lle', 'po', 'cu', 'ta'],
    picture: 'ballena',
  },
  {
    id: 'w_pato',
    word: 'pato',
    syllables: ['pa', 'to'],
    missingSyllableIndex: 0,
    distractorSyllables: ['pa', 'mi', 'lu', 'se'],
    picture: 'pato',
  },
  {
    id: 'w_perro',
    word: 'perro',
    syllables: ['pe', 'rro'],
    missingSyllableIndex: 0,
    distractorSyllables: ['pe', 'ga', 'so', 'ti'],
    picture: 'perro',
  },
  {
    id: 'w_mango',
    word: 'mango',
    syllables: ['man', 'go'],
    missingSyllableIndex: 1,
    distractorSyllables: ['go', 'la', 'pe', 'su'],
    picture: 'mango',
  },
  {
    id: 'w_sandia',
    word: 'sandía',
    syllables: ['san', 'dí', 'a'],
    missingSyllableIndex: 1,
    distractorSyllables: ['dí', 'mo', 'pa', 'le'],
    picture: 'sandia',
  },
  {
    id: 'w_libro',
    word: 'libro',
    syllables: ['li', 'bro'],
    missingSyllableIndex: 0,
    distractorSyllables: ['li', 'ma', 'to', 'fu'],
    picture: 'libro',
  },
];

export interface SyllableCountItem {
  id: string;
  word: string;
  syllables: string[];
  picture: PictureKey;
}

export const SYLLABLE_COUNT_ITEMS: SyllableCountItem[] = [
  { id: 'sc_sol', word: 'sol', syllables: ['sol'], picture: 'sol' },
  { id: 'sc_pan', word: 'pez', syllables: ['pez'], picture: 'pez' },
  { id: 'sc_gato', word: 'gato', syllables: ['ga', 'to'], picture: 'gato' },
  { id: 'sc_luna', word: 'luna', syllables: ['lu', 'na'], picture: 'luna' },
  { id: 'sc_casa', word: 'casa', syllables: ['ca', 'sa'], picture: 'casa' },
  { id: 'sc_mango', word: 'mango', syllables: ['man', 'go'], picture: 'mango' },
  { id: 'sc_pelota', word: 'pelota', syllables: ['pe', 'lo', 'ta'], picture: 'pelota' },
  { id: 'sc_arepa', word: 'arepa', syllables: ['a', 're', 'pa'], picture: 'arepa' },
  { id: 'sc_manzana', word: 'manzana', syllables: ['man', 'za', 'na'], picture: 'manzana' },
  { id: 'sc_tortuga', word: 'tortuga', syllables: ['tor', 'tu', 'ga'], picture: 'tortuga' },
  { id: 'sc_helado', word: 'helado', syllables: ['he', 'la', 'do'], picture: 'helado' },
  { id: 'sc_estrella', word: 'estrella', syllables: ['es', 'tre', 'lla'], picture: 'estrella' },
  { id: 'sc_naranja', word: 'naranja', syllables: ['na', 'ran', 'ja'], picture: 'naranja' },
  { id: 'sc_xilofono', word: 'xilófono', syllables: ['xi', 'ló', 'fo', 'no'], picture: 'xilofono' },
];

export interface WordSearchWordPlacement {
  word: string;
  row: number;
  col: number;
  dir: 'H' | 'V';
}

export interface WordSearchPuzzle {
  id: string;
  title: string;
  theme: string;
  grid: string[]; // 10 rows of 10 uppercase chars
  placements: WordSearchWordPlacement[];
}

function buildGrid(placements: WordSearchWordPlacement[], seedOffset: number): string[] {
  const size = 10;
  const matrix: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
  for (const p of placements) {
    for (let i = 0; i < p.word.length; i++) {
      const r = p.dir === 'H' ? p.row : p.row + i;
      const c = p.dir === 'H' ? p.col + i : p.col;
      if (r < size && c < size) {
        matrix[r][c] = p.word[i];
      }
    }
  }
  const alphabet = 'ABCDEFGHILMNOPRSTUVZ';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!matrix[r][c]) {
        const idx = (r * 7 + c * 11 + seedOffset) % alphabet.length;
        matrix[r][c] = alphabet[idx];
      }
    }
  }
  return matrix.map((row) => row.join(''));
}

const WS_PLACEMENTS: {
  id: string;
  title: string;
  theme: string;
  placements: WordSearchWordPlacement[];
}[] = [
  {
    id: 'ws_animales',
    title: 'Sopa 1 · Animales',
    theme: 'Encuentra los 5 animales escondidos',
    placements: [
      { word: 'GATO', row: 0, col: 1, dir: 'H' },
      { word: 'PERRO', row: 2, col: 0, dir: 'H' },
      { word: 'OSO', row: 0, col: 8, dir: 'V' },
      { word: 'PATO', row: 5, col: 4, dir: 'H' },
      { word: 'LEON', row: 4, col: 1, dir: 'V' },
    ],
  },
  {
    id: 'ws_frutas',
    title: 'Sopa 2 · Frutas y Sabores',
    theme: 'Encuentra 5 frutas deliciosas',
    placements: [
      { word: 'FRESA', row: 1, col: 1, dir: 'H' },
      { word: 'UVAS', row: 3, col: 5, dir: 'H' },
      { word: 'MANGO', row: 5, col: 0, dir: 'H' },
      { word: 'PERA', row: 4, col: 8, dir: 'V' },
      { word: 'KIWI', row: 8, col: 2, dir: 'H' },
    ],
  },
  {
    id: 'ws_colegio',
    title: 'Sopa 3 · En el Colegio',
    theme: 'Objetos que usas para estudiar',
    placements: [
      { word: 'LAPIZ', row: 0, col: 2, dir: 'H' },
      { word: 'LIBRO', row: 2, col: 0, dir: 'V' },
      { word: 'MESA', row: 4, col: 4, dir: 'H' },
      { word: 'REGLA', row: 7, col: 3, dir: 'H' },
      { word: 'TIZA', row: 1, col: 9, dir: 'V' },
    ],
  },
  {
    id: 'ws_naturaleza',
    title: 'Sopa 4 · Naturaleza',
    theme: 'Elementos del cielo y la tierra',
    placements: [
      { word: 'SOL', row: 0, col: 0, dir: 'H' },
      { word: 'LUNA', row: 2, col: 5, dir: 'H' },
      { word: 'NUBE', row: 5, col: 1, dir: 'H' },
      { word: 'FLOR', row: 3, col: 8, dir: 'V' },
      { word: 'RIO', row: 7, col: 4, dir: 'H' },
    ],
  },
  {
    id: 'ws_colombia',
    title: 'Sopa 5 · Sabores de Casa',
    theme: 'Comidas y objetos cotidianos',
    placements: [
      { word: 'AREPA', row: 1, col: 2, dir: 'H' },
      { word: 'QUESO', row: 3, col: 1, dir: 'H' },
      { word: 'PAN', row: 6, col: 6, dir: 'H' },
      { word: 'CASA', row: 4, col: 9, dir: 'V' },
      { word: 'CAFE', row: 8, col: 0, dir: 'H' },
    ],
  },
  {
    id: 'ws_juguetes',
    title: 'Sopa 6 · Hora de Jugar',
    theme: 'Tus juguetes favoritos',
    placements: [
      { word: 'PELOTA', row: 0, col: 2, dir: 'H' },
      { word: 'DADO', row: 3, col: 0, dir: 'V' },
      { word: 'GLOBO', row: 4, col: 4, dir: 'H' },
      { word: 'YOYO', row: 7, col: 2, dir: 'H' },
      { word: 'CARRO', row: 2, col: 8, dir: 'V' },
    ],
  },
];

export const WORD_SEARCH_PUZZLES: WordSearchPuzzle[] = WS_PLACEMENTS.map((item, index) => ({
  ...item,
  grid: buildGrid(item.placements, index * 5 + 3),
}));

export interface StoryQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface ShortStory {
  id: string;
  title: string;
  cityTag: string;
  picture: PictureKey;
  paragraphs: string[];
  drawPrompt: string;
  questions: StoryQuestion[];
}

export const SHORT_STORIES: ShortStory[] = [
  {
    id: 'story_arepa',
    title: 'La arepa de Sara',
    cityTag: 'Medellín',
    picture: 'arepa',
    paragraphs: [
      'Cada domingo por la mañana, Sara ayuda a su abuela en la cocina de su casa en Medellín.',
      'Juntas preparan arepas doradas con queso fresco y las sirven calientitas en un plato azul.',
      'Al probar el primer bocado, Sara sonríe porque comparte un desayuno delicioso con su familia.',
    ],
    drawPrompt: 'Dibuja a Sara compartiendo una arepa dorada con queso en su plato azul.',
    questions: [
      {
        question: '¿Con quién prepara Sara las arepas los domingos?',
        options: ['Con su abuela', 'Con su profesora', 'Con su vecino'],
        correctIndex: 0,
      },
      {
        question: '¿En qué ciudad vive Sara?',
        options: ['Bogotá', 'Medellín', 'Cali'],
        correctIndex: 1,
      },
      {
        question: '¿Qué ingrediente especial llevan las arepas?',
        options: ['Mermelada', 'Queso fresco', 'Chocolate'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'story_toby',
    title: 'Toby y la pelota',
    cityTag: 'Parque del barrio',
    picture: 'pelota',
    paragraphs: [
      'Toby es un perro juguetón de orejas largas que adora correr en el pasto verde.',
      'Su juguete favorito es una pelota blanca con manchas negras que rebota muy alto.',
      'Cuando Mateo lanza la pelota cerca del árbol, Toby corre veloz y la trae de vuelta moviendo la cola.',
    ],
    drawPrompt: 'Dibuja a Toby corriendo feliz tras su pelota blanca y negra.',
    questions: [
      {
        question: '¿Qué animal es Toby?',
        options: ['Un gato dormilón', 'Un perro juguetón', 'Una tortuga lenta'],
        correctIndex: 1,
      },
      {
        question: '¿Cómo es el juguete favorito de Toby?',
        options: ['Una pelota blanca y negra', 'Un carro rojo', 'Un hueso azul'],
        correctIndex: 0,
      },
      {
        question: '¿Qué hace Toby cuando Mateo lanza la pelota?',
        options: ['Se esconde', 'La trae de vuelta', 'Se queda dormido'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'story_finca',
    title: 'Paseo a la finca',
    cityTag: 'Eje Cafetero',
    picture: 'flor',
    paragraphs: [
      'En vacaciones, Camila viajó con sus papás a una finca rodeada de montañas verdes en el Eje Cafetero.',
      'Temprano escuchó cantar a los pájaros y vio vacas pastando junto a flores de muchos colores.',
      'Por la tarde recogieron naranjas dulces del árbol y tomaron jugo recién exprimido.',
    ],
    drawPrompt: 'Dibuja las montañas verdes de la finca con flores y un árbol de naranjas.',
    questions: [
      {
        question: '¿Qué región visitó Camila en vacaciones?',
        options: ['La playa', 'El Eje Cafetero', 'El desierto'],
        correctIndex: 1,
      },
      {
        question: '¿Qué animales vio pastando cerca de las flores?',
        options: ['Ballenas', 'Vacas', 'Pingüinos'],
        correctIndex: 1,
      },
      {
        question: '¿Qué fruta recogieron del árbol por la tarde?',
        options: ['Naranjas dulces', 'Fresas', 'Uvas moradas'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_bogota',
    title: 'La lluvia en Bogotá',
    cityTag: 'Bogotá',
    picture: 'nube',
    paragraphs: [
      'Una tarde gris en Bogotá, las nubes cubrieron los cerros y comenzó a caer una lluvia suave.',
      'Nicolás se puso su chaqueta amarilla y miró por la ventana las gotitas resbalar por el vidrio.',
      'En la mesa, su mamá sirvió agua de panela caliente con queso para disfrutar el frío en casa.',
    ],
    drawPrompt: 'Dibuja la lluvia cayendo sobre los cerros y una taza calientita en la mesa.',
    questions: [
      {
        question: '¿De qué color es la chaqueta que se puso Nicolás?',
        options: ['Azul', 'Amarilla', 'Verde'],
        correctIndex: 1,
      },
      {
        question: '¿Qué bebida caliente preparó su mamá?',
        options: ['Jugo con hielo', 'Agua de panela con queso', 'Limonada'],
        correctIndex: 1,
      },
      {
        question: '¿Cómo estaba el clima esa tarde en Bogotá?',
        options: ['Muy soleado', 'Con lluvia suave', 'Con viento fuerte'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'story_matilde',
    title: 'La tortuga del colegio',
    cityTag: 'Salón de clase',
    picture: 'tortuga',
    paragraphs: [
      'En el jardín del colegio vive Matilde, una tortuga tranquila de caparazón verde brillante.',
      'Todos los niños de primero le llevan hojas frescas de lechuga y cuidan que su agua esté limpia.',
      'Matilde camina despacio por la hierba y saluda sacando la cabeza cuando escucha sus nombres.',
    ],
    drawPrompt: 'Dibuja a Matilde la tortuga comiendo hojas de lechuga en el jardín.',
    questions: [
      {
        question: '¿Cómo se llama la tortuga del colegio?',
        options: ['Sara', 'Matilde', 'Luna'],
        correctIndex: 1,
      },
      {
        question: '¿Qué alimento le llevan los niños?',
        options: ['Hojas de lechuga', 'Helado de fresa', 'Galletas'],
        correctIndex: 0,
      },
      {
        question: '¿Dónde vive Matilde?',
        options: ['En la playa', 'En el jardín del colegio', 'En la cocina'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'story_tomas',
    title: 'El cumpleaños de Tomás',
    cityTag: 'Cali',
    picture: 'globo',
    paragraphs: [
      'Hoy es una fiesta muy especial en Cali porque Tomás cumple siete años y decoró el patio con globos.',
      'Sus amigos bailaron música alegre y soplaron juntos las siete velitas de un gran pastel de chocolate.',
      'Antes de despedirse, Tomás agradeció los dibujos y abrazos que recibió en su día.',
    ],
    drawPrompt: 'Dibuja el pastel de cumpleaños de Tomás con siete velitas y globos de colores.',
    questions: [
      {
        question: '¿Cuántos años cumple Tomás?',
        options: ['Cinco años', 'Siete años', 'Nueve años'],
        correctIndex: 1,
      },
      {
        question: '¿Con qué decoraron el patio en Cali?',
        options: ['Con globos', 'Con nieve', 'Con libros'],
        correctIndex: 0,
      },
      {
        question: '¿De qué sabor era el gran pastel?',
        options: ['De vainilla', 'De chocolate', 'De limón'],
        correctIndex: 1,
      },
    ],
  },
];

export const COLORING_TEMPLATES: { letter: string; word: string; picture: PictureKey }[] = [
  { letter: 'A', word: 'Arepa', picture: 'arepa' },
  { letter: 'B', word: 'Ballena', picture: 'ballena' },
  { letter: 'C', word: 'Casa', picture: 'casa' },
  { letter: 'D', word: 'Dado', picture: 'dado' },
  { letter: 'E', word: 'Estrella', picture: 'estrella' },
  { letter: 'F', word: 'Fresa', picture: 'fresa' },
  { letter: 'G', word: 'Gato', picture: 'gato' },
  { letter: 'H', word: 'Helado', picture: 'helado' },
  { letter: 'L', word: 'Luna', picture: 'luna' },
  { letter: 'M', word: 'Manzana', picture: 'manzana' },
  { letter: 'N', word: 'Nube', picture: 'nube' },
  { letter: 'O', word: 'Oso', picture: 'oso' },
  { letter: 'P', word: 'Pelota', picture: 'pelota' },
  { letter: 'Q', word: 'Queso', picture: 'queso' },
  { letter: 'S', word: 'Sol', picture: 'sol' },
  { letter: 'T', word: 'Tortuga', picture: 'tortuga' },
  { letter: 'U', word: 'Uvas', picture: 'uvas' },
  { letter: 'W', word: 'Wafle', picture: 'wafle' },
  { letter: 'X', word: 'Xilófono', picture: 'xilofono' },
  { letter: 'Z', word: 'Zapato', picture: 'zapato' },
];
