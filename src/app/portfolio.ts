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
  screenshot?: string;
  mobileFocus?: string;
  description?: LocalizedText;
  contribution: LocalizedText;
  shortName?: string;
  technologies: ProjectTechnology[];
  github?: string;
  deployment?: string;
  report?: string;
}

// Un solo recurso local por tecnología, compartido entre fichas y resumen.
const technologyLogos = {
  HTML: 'html5.svg',
  CSS: 'css3.svg',
  JavaScript: 'javascript.svg',
  TypeScript: 'typescript.svg',
  Angular: 'angular.svg',
  React: 'react.svg',
  'Node.js': 'nodedotjs.svg',
  npm: 'npm.svg',
  Java: 'java.svg',
  'Spring Boot': 'springboot.svg',
  'C#': 'csharp.svg',
  Python: 'python.svg',
  pandas: 'pandas.svg',
  NumPy: 'numpy.svg',
  'scikit-learn': 'scikitlearn.svg',
  'Google Colab': 'googlecolab.svg',
  FastAPI: 'fastapi.svg',
  PostgreSQL: 'postgresql.svg',
  JSON: 'json.svg',
  Docker: 'docker.svg',
  'Home Assistant': 'homeassistant.svg',
  WebSocket: 'websocket.svg',
  'Anime.js': 'animejs.png',
  AWS: 'amazonwebservices.svg',
  Azure: 'azure.svg',
  Playwright: 'playwright.svg',
  'GitHub Actions': 'githubactions.svg',
  'ASP.NET Core': 'dotnetcore.svg',
  'Cisco Packet Tracer': 'cisco.svg',
  VLSM: 'subnet.svg',
  OSPF: 'routing.svg',
  EIGRP: 'routing.svg',
  RIPv2: 'routing.svg',
  DHCP: 'dhcp.svg',
  DNS: 'dns.svg',
  FTP: 'ftp.svg',
};

function technology(name: keyof typeof technologyLogos, featured = false): ProjectTechnology {
  return { name, logo: technologyLogos[name], featured };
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
      technology('React', true),
      technology('TypeScript', true),
      { name: 'Tailwind CSS', logo: 'tailwind.svg', featured: true },
      { name: 'NestJS', logo: 'nestjs.svg', featured: true },
      technology('PostgreSQL', true),
      { name: 'Wompi', logo: 'wompi.svg', featured: true },
      technology('Node.js'),
      { name: 'TypeORM', logo: 'typeorm.svg' },
      { name: 'Swagger / OpenAPI', logo: 'swagger.svg' },
      { name: 'Auth0', logo: 'auth0.svg' },
      { name: 'Cloudinary', logo: 'cloudinary.svg' },
      { name: 'Gmail API', logo: 'gmail.svg' },
      { name: 'Google Calendar API', logo: 'googlecalendar.svg' },
      technology('GitHub Actions'),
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
      technology('React', true),
      technology('TypeScript', true),
      { name: 'Vite', logo: 'vite.svg', featured: true },
      { name: 'Java 21', logo: 'openjdk.svg', featured: true },
      technology('Spring Boot', true),
      technology('PostgreSQL', true),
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
      technology('FastAPI', true),
      technology('Angular', true),
      technology('PostgreSQL', true),
      { name: 'Docker Compose', logo: 'docker.svg', featured: true },
      technology('Home Assistant', true),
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
export const secondaryProjects: (Project & {
  thumbnail: string;
  screenshot: string;
  alt: LocalizedText;
})[] = [
  {
    thumbnail: 'projects/portafolio-mini.webp',
    screenshot: 'projects/portafolio.webp',
    mobileFocus: '81%',
    alt: {
      es: 'Portada oscura con el nombre de Andrés Sandino y una figura azul de líneas curvas',
      en: 'Dark homepage with Andrés Sandino’s name and a blue figure drawn with curved lines',
    },
    name: 'Portafolio · Andrés Sandino',
    englishName: 'Portfolio · Andrés Sandino',
    contribution: {
      es: 'Construí todo el portafolio desde cero. Sincronicé la animación del marco de navegación con el desplazamiento de la página usando Anime.js.',
      en: 'I built the entire portfolio from scratch. I used Anime.js to sync the navigation frame animation with page scrolling.',
    },
    technologies: [
      technology('Angular'),
      technology('TypeScript'),
      technology('CSS'),
      technology('Anime.js'),
    ],
    github: 'https://github.com/SandinoAND/portafolio-andres',
  },
  {
    thumbnail: 'projects/redes-mini.webp',
    screenshot: 'projects/redes.webp',
    report: '/projects/redes-informe.pdf',
    alt: {
      es: 'Topología de Cisco Packet Tracer con equipos agrupados en gris, rosa y azul',
      en: 'Cisco Packet Tracer topology with devices grouped in gray, pink and blue',
    },
    name: 'Red para tres secretarías',
    englishName: 'Network for three government departments',
    contribution: {
      es: 'Simulé la red de Educación, Salud y Tránsito. Diseñé subredes con VLSM, configuré la redistribución de rutas entre OSPF, EIGRP y RIPv2 y probé el acceso a los servicios.',
      en: 'I simulated a network for education, health and transport. I designed VLSM subnets, configured route redistribution across OSPF, EIGRP and RIPv2, and tested service access.',
    },
    technologies: [
      technology('Cisco Packet Tracer'),
      technology('VLSM'),
      technology('OSPF'),
      technology('EIGRP'),
      technology('RIPv2'),
      technology('DHCP'),
      technology('DNS'),
      technology('FTP'),
    ],
  },
  {
    thumbnail: 'projects/rotacion-mini.webp',
    screenshot: 'projects/rotacion.webp',
    alt: {
      es: 'Tabla de evaluación de modelos en Fase4_Modeling_IBM_HR.ipynb de Google Colab',
      en: 'Model evaluation table in the Google Colab notebook Fase4_Modeling_IBM_HR.ipynb',
    },
    name: 'Predicción de rotación de personal',
    englishName: 'Employee attrition prediction',
    contribution: {
      es: 'Implementé el recálculo del riesgo de rotación al elegir o editar un registro simulado y organicé la vista para comparar los datos con el resultado.',
      en: 'I made the attrition risk update whenever a simulated record is selected or edited, and arranged the inputs and result for easy comparison.',
    },
    technologies: [
      technology('HTML'),
      technology('CSS'),
      technology('JavaScript'),
      technology('JSON'),
      technology('Python'),
      technology('pandas'),
      technology('NumPy'),
      technology('scikit-learn'),
      technology('Google Colab'),
    ],
    github: 'https://github.com/SandinoAND/prediccion-rotacion-ibm-hr',
  },
];

/** Los campos vacíos mantienen los canales pendientes sin enlaces activos. */
export const contact = {
  email: 'andressandino22@gmail.com',
  linkedin: 'https://www.linkedin.com/in/andres-sandino/',
  instagram: 'https://www.instagram.com/_andresandino_/',
  github: 'https://github.com/SandinoAND',
  whatsapp: 'https://wa.me/573106717989',
};

/** Listas personales independientes de las integraciones de cada proyecto. */
export const technologySummary = {
  current: [
    technology('HTML'),
    technology('CSS'),
    technology('JavaScript'),
    technology('TypeScript'),
    technology('Angular'),
    technology('React'),
    technology('Node.js'),
    technology('npm'),
    technology('Java'),
    technology('Spring Boot'),
    technology('C#'),
    technology('Python'),
    technology('FastAPI'),
    technology('PostgreSQL'),
    technology('JSON'),
    technology('Docker'),
    technology('Home Assistant'),
    technology('WebSocket'),
  ],
  learning: [technology('Anime.js'), technology('AWS'), technology('Azure')],
  next: [technology('Playwright'), technology('GitHub Actions'), technology('ASP.NET Core')],
};
