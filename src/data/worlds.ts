import { AgeFilter, MascotId, WorkbookPdf, WorldId } from '../types/aprendo';

export interface WorldCardInfo {
  id: WorldId;
  title: string;
  subtitle: string;
  ageLabel: string;
  ageGroups: Exclude<AgeFilter, 'all'>[];
  activitiesCount: number;
  mascot: MascotId;
  accentHex: string;
  imageUrl: string;
  highlights: string[];
}

export const WORLDS_CATALOG: WorldCardInfo[] = [
  {
    id: 'lectoescritura',
    title: 'Lectoescritura Aventura',
    subtitle: 'Trazos, vocales, sílabas, sopas de letras, cuentos colombianos y colorear.',
    ageLabel: '4 a 10 años',
    ageGroups: ['4-6', '7-8'],
    activitiesCount: 6,
    mascot: 'abeja',
    accentHex: '#0284C7',
    imageUrl: '/src/assets/images/world_lectoescritura_1796931741836.jpg',
    highlights: ['Pizarra de trazos y letras', '6 lecturas con audio', '6 sopas de letras'],
  },
  {
    id: 'matematicas',
    title: 'Matemáticas en Acción',
    subtitle: 'Números hasta 200, valor posicional, sumas, restas, ruedas, división y pirámides.',
    ageLabel: '1° a 5° grado',
    ageGroups: ['4-6', '7-8', '9-11'],
    activitiesCount: 6,
    mascot: 'buho',
    accentHex: '#2563EB',
    imageUrl: '/src/assets/images/world_matematicas_1796931741392.jpg',
    highlights: ['Bloques C·D·U', 'Ruedas de multiplicar', 'Pirámides y problemas'],
  },
  {
    id: 'tablas',
    title: 'Mural de las Tablas',
    subtitle: 'Tablas ilustradas del 1 al 10, Tabla Pitagórica interactiva y reto relámpago.',
    ageLabel: '2° a 5° grado',
    ageGroups: ['7-8', '9-11'],
    activitiesCount: 3,
    mascot: 'leon',
    accentHex: '#059669',
    imageUrl: '/src/assets/images/world_tablas_1796931741393.jpg',
    highlights: ['Tabla pitagórica 10×10', 'Voz para cada tabla', 'Desafío sin repetir'],
  },
  {
    id: 'uno',
    title: 'UNO de las 4 Operaciones',
    subtitle: 'Baraja oficial de 108 cartas con suma, resta, multiplicación, división y comodines.',
    ageLabel: 'Juego familiar',
    ageGroups: ['7-8', '9-11'],
    activitiesCount: 2,
    mascot: 'ballena',
    accentHex: '#DC2626',
    imageUrl: '/src/assets/images/world_uno_1796931742434.jpg',
    highlights: ['Juega vs. Bots', 'Pasar el dispositivo', 'Cálculo rápido y ¡UNO!'],
  },
  {
    id: 'fracciones',
    title: 'Laboratorio de Fracciones',
    subtitle: 'Pinta pizzas y barras, calcula fracción de frutas, equivalencias y sumas.',
    ageLabel: '3° a 5° grado',
    ageGroups: ['9-11'],
    activitiesCount: 5,
    mascot: 'tortuga',
    accentHex: '#0D9488',
    imageUrl: '/src/assets/images/world_fracciones_1796931743859.jpg',
    highlights: ['Colorea pizza o barra', 'Fracción con dibujos', 'Compara y suma visual'],
  },
  {
    id: 'medidas',
    title: 'Medidas y Tienda de Don Pedro',
    subtitle: 'Regla en cm, balanza con dibujos, vasos medidores, reloj móvil y tienda en pesos.',
    ageLabel: '1° a 5° grado',
    ageGroups: ['4-6', '7-8', '9-11'],
    activitiesCount: 4,
    mascot: 'oso',
    accentHex: '#D97706',
    imageUrl: '/src/assets/images/world_medidas_1796931742973.jpg',
    highlights: ['Reloj interactivo', 'Regla y balanza ilustrada', 'Tienda en COP $'],
  },
];

export const WORKBOOK_PDFS: WorkbookPdf[] = [
  {
    id: 'lectoescritura',
    title: 'Cuaderno de Lectoescritura',
    subtitle: 'Trazos, vocales, abecedario, sílabas, sopas de letras y lecturas cortas.',
    ageLabel: '4 a 10 años',
    pagesLabel: '189 páginas',
    fileUrl: '/assets/aistudio/Aprendo_Kids_Lectoescritura_6c301e8a.pdf',
  },
  {
    id: 'matematicas',
    title: 'Cuaderno de Matemáticas',
    subtitle: 'Números, sistema decimal, las 4 operaciones, pirámides y situaciones problema.',
    ageLabel: '1° a 5° grado',
    pagesLabel: '299 páginas',
    fileUrl: '/assets/aistudio/Aprendo_Kids_Matematicas_d2dd38ea.pdf',
  },
  {
    id: 'tablas',
    title: 'Bono: Mural de las Tablas',
    subtitle: 'Tablas del 1 al 10 a color y Tabla Pitagórica de referencia.',
    ageLabel: '2° a 5° grado',
    pagesLabel: '12 páginas',
    fileUrl: '/assets/aistudio/Aprendo_Kids_Bono_Mural_de_las_Tablas_1d7e4a35.pdf',
  },
  {
    id: 'uno',
    title: 'Bono: UNO de las 4 Operaciones',
    subtitle: 'Baraja imprimible de 108 cartas para practicar cálculo mental jugando.',
    ageLabel: 'Juego de mesa',
    pagesLabel: '16 páginas',
    fileUrl: '/assets/aistudio/Aprendo_Kids_Bono_UNO_4_Operaciones_cc4be09f.pdf',
  },
  {
    id: 'fracciones',
    title: 'Bono: Cuaderno de Fracciones',
    subtitle: 'Representación gráfica, fracciones de cantidad, comparación y operaciones.',
    ageLabel: '3° a 5° grado',
    pagesLabel: '30 páginas',
    fileUrl: '/assets/aistudio/Aprendo_Kids_Bono_Fracciones_1c88546d.pdf',
  },
  {
    id: 'medidas',
    title: 'Bono: Medidas y Dinero',
    subtitle: 'Longitud, masa, capacidad, el reloj, calendario y el peso colombiano.',
    ageLabel: '1° a 5° grado',
    pagesLabel: '50 páginas',
    fileUrl: '/assets/aistudio/Aprendo_Kids_Bono_Medidas_0b04b4a3.pdf',
  },
];
