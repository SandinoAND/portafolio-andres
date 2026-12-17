/** Datos de una tarjeta. Los enlaces se omiten hasta disponer de una URL real. */
export interface Project {
  name: string;
  visual?: 'paw' | 'room' | 'smart';
  contribution: { es: string; en: string };
  technologies: string[];
  github?: string;
  deployment?: string;
  exampleNetworks?: string[];
}

/** Proyectos visibles, en orden de lectura. Completar solo con datos confirmados. */
export const projects: Project[] = [
  {
    visual: 'paw',
    name: 'Fundación Dejando Huellas Felices',
    contribution: { es: 'Aporte por documentar.', en: 'Contribution to be documented.' },
    technologies: [],
  },
  {
    visual: 'smart',
    name: 'SmartRoom',
    contribution: { es: 'Aporte por documentar.', en: 'Contribution to be documented.' },
    technologies: [],
  },
  {
    visual: 'room',
    name: 'Room',
    contribution: { es: 'Aporte por documentar.', en: 'Contribution to be documented.' },
    technologies: [],
  },
];

/** Fichas secundarias. Las redes de ejemplo se muestran sin enlaces. */
export const secondaryProjects: Project[] = [
  {
    name: 'Portafolio · Andrés Sandino',
    contribution: {
      es: 'Desarrollé la navegación bilingüe y la animación vinculada al scroll.',
      en: 'I built the bilingual navigation and scroll-driven animation.',
    },
    technologies: ['Angular', 'TypeScript', 'CSS', 'Anime.js'],
    github: 'https://github.com/SandinoAND/portafolio-andres',
  },
  {
    name: 'Ruta Verde',
    contribution: {
      es: 'Mapa de ciclorutas de Bogotá con filtros por distancia y dificultad.',
      en: 'A Bogotá cycling map with distance and difficulty filters.',
    },
    technologies: ['TypeScript', 'CSS'],
    exampleNetworks: ['Instagram @ruta.verde', 'Behance / Ruta Verde'],
  },
];

/** Los campos vacíos mantienen los canales pendientes sin enlaces activos. */
export const contact = {
  email: '',
  linkedin: '',
  github: 'https://github.com/SandinoAND',
  whatsapp: '',
};
