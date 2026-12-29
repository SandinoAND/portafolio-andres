import { readFile, writeFile } from 'node:fs/promises';

// Angular copia los recursos a esta carpeta antes de ejecutar postbuild.
const output = new URL('../dist/portafolio-andres/browser/', import.meta.url);
const file = (name) => new URL(name, output);
const site = process.env.SITE_URL;

if (!site) {
  console.info('Sin SITE_URL se omiten la URL canónica, la imagen social y el sitemap.');
} else {
  const url = new URL(site);
  if (
    url.protocol !== 'https:' ||
    url.href !== url.origin + '/' ||
    !/^[a-z0-9.-]+$/.test(url.hostname)
  ) {
    throw new Error(
      'SITE_URL debe ser la raíz HTTPS del sitio, sin rutas, parámetros ni fragmentos.',
    );
  }

  const image = new URL('og-image.jpg', url);
  const alt =
    'Andrés Sandino, desarrollador de software. Figura de líneas azules sobre fondo oscuro.';
  const tags = `
    <link rel="canonical" href="${url}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${alt}">
    <meta name="twitter:image" content="${image}">
    <meta name="twitter:image:alt" content="${alt}">`;

  const html = await readFile(file('index.html'), 'utf8');
  const robots = await readFile(file('robots.txt'), 'utf8');
  // Las secciones con # son anclas de la misma página.
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}</loc></url>
</urlset>
`;
  await writeFile(file('index.html'), html.replace('</head>', tags + '\n</head>'));
  await writeFile(file('robots.txt'), robots.trimEnd() + '\nSitemap: ' + url + 'sitemap.xml\n');
  await writeFile(file('sitemap.xml'), sitemap);
}
