/** Datos de una tarjeta. Los enlaces se omiten hasta disponer de una URL real. */
export interface Project {
  name: string;
  contribution: { es: string; en: string };
  technologies: string[];
  github?: string;
  deployment?: string;
}

/** Proyectos visibles, en orden de lectura. Completar solo con datos confirmados. */
export const projects: Project[] = [
  {
    name: 'Fundación Dejando Huellas Felices',
    contribution: { es: 'Aporte por documentar.', en: 'Contribution to be documented.' },
    technologies: [],
  },
  {
    name: 'Portafolio · Andrés Sandino',
    contribution: {
      es: 'Desarrollé la navegación bilingüe y la animación vinculada al scroll.',
      en: 'I built the bilingual navigation and scroll-driven animation.',
    },
    technologies: ['Angular', 'TypeScript', 'CSS', 'Anime.js'],
    github: 'https://github.com/SandinoAND/portafolio-andres',
  },
];

/** Los campos vacíos mantienen los canales pendientes sin enlaces activos. */
export const contact = {
  email: '',
  linkedin: '',
  github: 'https://github.com/SandinoAND',
  whatsapp: '',
};
