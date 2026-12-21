type LocalizedText = { es: string; en: string };

/** Recursos locales de una demo y tamaño original del fotograma. */
export interface ProjectDemoMedia {
  video: string;
  poster: string;
  mobilePosition?: string;
  width: number;
  height: number;
}

/** Tecnología o integración documentada, con marca si está disponible. */
export interface ProjectTechnology {
  name: string;
  logo?: string;
  featured?: boolean;
}

/** Datos de una tarjeta. Los enlaces se omiten hasta disponer de una URL real. */
export interface Project {
  name: string;
  englishName?: string;
  demo?: ProjectDemoMedia;
  description?: LocalizedText;
  contribution: LocalizedText;
  shortName?: string;
  technologies: ProjectTechnology[];
  github?: string;
  deployment?: string;
}

/** Proyectos visibles, en orden de lectura. Completar solo con datos confirmados. */
export const projects: Project[] = [
  {
    name: 'SANA',
    description: {
      es: 'Portal web para la Fundación Dejando Huellas Felices con citas, contenidos y donaciones en línea.',
      en: 'A web portal for Fundación Dejando Huellas Felices with appointments, content, and online donations.',
    },
    contribution: {
      es: 'Coordiné el proyecto y desarrollé el frontend del portal. Implementé la gestión de contenidos y el registro de consentimientos. También contribuí a los módulos de usuarios, citas y donaciones.',
      en: 'I coordinated the project and built the portal frontend. I implemented content management and consent tracking, and contributed to user management, appointments and donations.',
    },
    technologies: [
      { name: 'Next.js', logo: 'nextjs.svg', featured: true },
      { name: 'React', logo: 'react.svg', featured: true },
      { name: 'TypeScript', logo: 'typescript.svg', featured: true },
      { name: 'Tailwind CSS', logo: 'tailwind.svg', featured: true },
      { name: 'NestJS', logo: 'nestjs.svg', featured: true },
      { name: 'PostgreSQL', logo: 'postgresql.svg', featured: true },
      { name: 'Wompi', logo: 'wompi.svg', featured: true },
      { name: 'Node.js', logo: 'nodedotjs.svg' },
      { name: 'TypeORM', logo: 'typeorm.svg' },
      { name: 'Swagger / OpenAPI', logo: 'swagger.svg' },
      { name: 'Auth0', logo: 'auth0.svg' },
      { name: 'Cloudinary', logo: 'cloudinary.svg' },
      { name: 'Gmail API', logo: 'gmail.svg' },
      { name: 'Google Calendar API', logo: 'googlecalendar.svg' },
      { name: 'GitHub Actions', logo: 'githubactions.svg' },
      { name: 'SonarCloud', logo: 'sonarcloud.svg' },
      { name: 'Postman', logo: 'postman.svg' },
    ],
    github: 'https://github.com/SandinoAND/SANA',
    deployment: 'https://fundaciondejandohuellasfelices.vercel.app',
    demo: {
      video: 'projects/sana/Demo_SANA_Portafolio_Final.mp4',
      poster: 'projects/sana/portada.webp',
      width: 1280,
      height: 720,
    },
  },
  {
    name: 'Room Mind',
    description: {
      es: 'Una aplicación que convierte metas personales en misiones con tareas y recompensas.',
      en: 'An app that turns personal goals into missions with tasks and rewards.',
    },
    contribution: {
      es: 'Desplegué la interfaz en Vercel y la API en Render con PostgreSQL en Neon. Configuré CORS para las vistas previas y añadí un aviso mientras se inicia el servidor.',
      en: 'I deployed the frontend to Vercel and the API to Render with PostgreSQL on Neon. I configured CORS for preview deployments and added a notice while the server starts up.',
    },
    technologies: [
      { name: 'React', logo: 'react.svg', featured: true },
      { name: 'TypeScript', logo: 'typescript.svg', featured: true },
      { name: 'Vite', logo: 'vite.svg', featured: true },
      { name: 'Java 21', logo: 'openjdk.svg', featured: true },
      { name: 'Spring Boot', logo: 'springboot.svg', featured: true },
      { name: 'PostgreSQL', logo: 'postgresql.svg', featured: true },
      { name: 'Vercel', logo: 'vercel.svg' },
      { name: 'Render', logo: 'render.svg' },
      { name: 'Neon', logo: 'neon.svg' },
    ],
    github: 'https://github.com/SandinoAND/room-mind',
    deployment: 'https://room-mind.vercel.app',
    demo: {
      video: 'projects/room-mind/demo.mp4',
      poster: 'projects/room-mind/portada.webp',
      mobilePosition: '39% center',
      width: 1280,
      height: 720,
    },
  },
  {
    name: 'SmartRoom',
    description: {
      es: 'Panel de monitoreo y control de un laboratorio inteligente. Funcionó en un servidor de la universidad, con acceso exclusivo desde la red del campus.',
      en: 'A monitoring and control dashboard for a smart lab. It ran on a university server and was accessible only on the campus network.',
    },
    contribution: {
      es: 'Integré Home Assistant con la API y el panel para controlar dispositivos y consultar sensores por zona. Añadí el historial de mediciones y la opción de configurar cuánto tiempo se conservan.',
      en: 'I integrated Home Assistant with the API and dashboard to control devices and monitor sensors by area. I added historical readings and configurable data retention.',
    },
    technologies: [
      { name: 'FastAPI', logo: 'fastapi.svg', featured: true },
      { name: 'Angular', logo: 'angular.svg', featured: true },
      { name: 'PostgreSQL', logo: 'postgresql.svg', featured: true },
      { name: 'Docker Compose', logo: 'docker.svg', featured: true },
      { name: 'Home Assistant', logo: 'homeassistant.svg', featured: true },
    ],
    github: 'https://github.com/MCarvajalR/SmartRoom/tree/master',
    demo: {
      video: 'projects/smartroom/demo.mp4',
      poster: 'projects/smartroom/portada.webp',
      width: 1280,
      height: 720,
    },
  },
];

/** Proyectos secundarios con evidencia pública o una descripción sin enlaces privados. */
export const secondaryProjects: Project[] = [
  {
    name: 'Portafolio · Andrés Sandino',
    englishName: 'Portfolio · Andrés Sandino',
    contribution: {
      es: 'Desarrollé la navegación bilingüe, los temas claro y oscuro y el marco animado que acompaña el desplazamiento y la selección de proyectos.',
      en: 'I built the bilingual navigation, light and dark themes, and the animated frame that follows scrolling and project selection.',
    },
    technologies: [
      { name: 'Angular' },
      { name: 'TypeScript' },
      { name: 'CSS' },
      { name: 'Anime.js' },
    ],
    github: 'https://github.com/SandinoAND/portafolio-andres',
  },
  {
    name: 'Caso de redes · 2026-1',
    englishName: 'Network design · 2026-1',
    contribution: {
      es: 'Diseño de una red para Educación, Salud y Tránsito, con direccionamiento por subredes.',
      en: 'Network design for education, health and transportation services, with a subnet addressing plan.',
    },
    technologies: [{ name: 'Cisco Packet Tracer' }],
  },
  {
    name: 'Predicción de rotación de personal',
    englishName: 'Employee attrition prediction',
    contribution: {
      es: 'Implementé el recálculo del riesgo de rotación al elegir o editar un registro simulado y organicé la vista para comparar los datos con el resultado.',
      en: 'I made the attrition risk update whenever a simulated record is selected or edited, and arranged the inputs and result for easy comparison.',
    },
    technologies: [{ name: 'JavaScript' }, { name: 'JSON' }],
    github: 'https://github.com/SandinoAND/prediccion-rotacion-ibm-hr',
  },
];

/** Los campos vacíos mantienen los canales pendientes sin enlaces activos. */
export const contact = {
  email: '',
  linkedin: '',
  github: 'https://github.com/SandinoAND',
  whatsapp: '',
};
