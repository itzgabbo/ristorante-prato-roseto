// SEO e GEO: come il sito si presenta a Google e alle intelligenze artificiali (ChatGPT, Gemini,
// Perplexity...). Qui il server, prima di mandare home e menu, aggiunge nell'intestazione:
// - i "dati strutturati" (schema.org): chi siamo, indirizzo, orari, telefono, menu con i prezzi;
// - l'indirizzo ufficiale della pagina e le versioni in inglese e francese (?lang=en, ?lang=fr);
// - l'anteprima per WhatsApp e Facebook.
// Inoltre crea /robots.txt, /sitemap.xml e /llms.txt (scheda del ristorante in testo semplice,
// menu compreso, letta volentieri dalle intelligenze artificiali).
// Il menu viene preso dal database, quindi resta sempre allineato al pannello.
const fs = require('fs');
const path = require('path');
const MenuItem = require('./models/MenuItem');
const Category = require('./models/Category');
const Review = require('./models/Review');

const ROOT = path.join(__dirname, '..');
const SITE = (process.env.SITE_URL || 'https://ristorantepratoroseto.it').replace(/\/+$/, '');
const LANGS = ['it', 'en', 'fr'];
const LOCALE = { it: 'it_IT', en: 'en_GB', fr: 'fr_FR' };

// ---------- Dati del ristorante (gli stessi scritti nella home) ----------
const R = {
  name: 'Ristorante Prato Roseto',
  phone: '+39 06 907 5123',
  whatsapp: '+39 06 907 5123',
  email: 'ristorantepratoroseto@gmail.com',
  street: 'Via Santa Cornelia 10',
  postalCode: '00060',
  city: 'Formello',
  region: 'RM',
  country: 'IT',
  founded: '1975',
  instagram: 'https://www.instagram.com/ristorante_pratoroseto/',
  maps: 'https://www.google.com/maps/search/?api=1&query=Ristorante+Prato+Roseto+Formello',
  image: SITE + '/assets/img/foto/sala-1200.jpg',
  images: [
    SITE + '/assets/img/foto/sala-1200.jpg',
    SITE + '/assets/img/foto/pizza-acciughe-1200.jpg',
    SITE + '/assets/img/foto/carbonara-1200.jpg',
    SITE + '/assets/img/foto/brace-agnello-1200.jpg',
  ],
};

const TEXT = {
  it: {
    homeTitle: 'Prato Roseto · Ristorante a Formello, cucina romana e pizza a legna',
    homeDesc: 'Ristorante di famiglia a Formello dal 1975: primi romani, carne alla brace, pesce fresco e pizza dal forno a legna. Prenota online o chiamaci.',
    menuTitle: 'Il menu · Ristorante Prato Roseto, Formello',
    menuDesc: 'Il menu di Prato Roseto a Formello: antipasti, primi romani, secondi alla brace, pizze dal forno a legna, dolci e vini, con i prezzi.',
    about: 'Ristorante di famiglia a Formello (Roma), aperto nel 1975 in via Santa Cornelia e gestito dalla stessa famiglia, oggi alla terza generazione. Cucina romana (carbonara, cacio e pepe, amatriciana), carne alla brace, pesce fresco e pizza dal forno a legna. Aperto tutti i giorni; pizza e piatti da asporto; tavola calda dal lunedì al venerdì; feste ed eventi su misura.',
    menuName: 'Menu',
  },
  en: {
    homeTitle: 'Prato Roseto · Restaurant in Formello near Rome, Roman food and wood-fired pizza',
    homeDesc: 'Family-run restaurant in Formello, near Rome, since 1975: Roman pasta, grilled meat, fresh fish and wood-fired pizza. Book online or call us.',
    menuTitle: 'Menu · Ristorante Prato Roseto, Formello',
    menuDesc: 'The menu of Prato Roseto in Formello, near Rome: starters, Roman pasta, grilled meat, wood-fired pizzas, desserts and wines, with prices.',
    about: 'Family-run restaurant in Formello, near Rome, opened in 1975 and run by the same family, now in its third generation. Roman cooking (carbonara, cacio e pepe, amatriciana), grilled meat, fresh fish and wood-fired pizza. Open every day; pizza and dishes to take away; parties and events.',
    menuName: 'Menu',
  },
  fr: {
    homeTitle: 'Prato Roseto · Restaurant à Formello près de Rome, cuisine romaine et pizza au feu de bois',
    homeDesc: 'Restaurant familial à Formello, près de Rome, depuis 1975 : pâtes romaines, viandes grillées, poisson frais et pizza au feu de bois. Réservez en ligne ou appelez-nous.',
    menuTitle: 'La carte · Ristorante Prato Roseto, Formello',
    menuDesc: 'La carte de Prato Roseto à Formello, près de Rome : entrées, pâtes romaines, grillades, pizzas au feu de bois, desserts et vins, avec les prix.',
    about: 'Restaurant familial à Formello, près de Rome, ouvert en 1975 et tenu par la même famille, aujourd’hui à la troisième génération. Cuisine romaine (carbonara, cacio e pepe, amatriciana), viandes grillées, poisson frais et pizza au feu de bois. Ouvert tous les jours ; pizzas et plats à emporter ; fêtes et événements.',
    menuName: 'Carte',
  },
};

// Orari: lunedi' solo pranzo, martedi'-domenica pranzo e cena
const HOURS = [
  { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '12:00', closes: '15:30' },
  { days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '19:00', closes: '23:00' },
];

// Chiusura per ferie (estremi compresi). Le stesse date sono in js/avviso.js. Dopo la fine non esce piu' niente.
const CHIUSURA = { da: '2026-12-24', a: '2027-01-06', fine: '2027-01-07T00:00:00+01:00', testo: 'chiuso per ferie dal 24 dicembre 2026 al 6 gennaio 2027 compresi, riapre giovedì 7 gennaio 2027' };
const inChiusura = () => Date.now() < Date.parse(CHIUSURA.fine);

// ---------- Utilita' ----------
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonLd = (obj) => '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>';
const pageUrl = (p, lang) => SITE + p + (lang && lang !== 'it' ? '?lang=' + lang : '');
const priceText = (n) => Number(n).toFixed(2).replace('.', ',') + ' €';

let dict = {};
try { dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'menu-i18n.json'), 'utf8')); } catch (e) { dict = {}; }
function trText(group, text, lang) {
  if (lang === 'it' || !text) return text;
  const g = dict[group] || {};
  return (g[text] && g[text][lang]) || (g[text.trim()] && g[text.trim()][lang]) || text;
}
function dishText(item, field, group, lang) {
  if (lang === 'it') return item[field];
  const saved = item.translations && item.translations[lang] && item.translations[lang][field];
  return (saved && String(saved).trim()) || trText(group, item[field], lang);
}

// ---------- Menu dal database (tenuto in memoria 2 minuti) ----------
let menuCache = { at: 0, data: null };
async function getMenu() {
  if (menuCache.data && Date.now() - menuCache.at < 120000) return menuCache.data;
  const [cats, items] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    MenuItem.find({ isAvailable: true }).sort({ order: 1, name: 1 }).lean(),
  ]);
  const sections = cats
    .filter((c) => !/tutti|^all$/i.test(c.name || '') && !/tutti/i.test(c.displayName || ''))
    .map((c) => ({ key: c.name, title: c.displayName || c.name, items: items.filter((i) => i.category === c.name) }))
    .filter((s) => s.items.length);
  menuCache = { at: Date.now(), data: sections };
  return sections;
}
async function getMenuSafe() {
  try { return await getMenu(); } catch (e) { console.error('SEO: menu non letto', e.message); return []; }
}
function sectionTitle(s, lang) {
  const c = dict.categories && dict.categories[s.key];
  return (lang !== 'it' && c && c[lang]) || s.title;
}

// ---------- Dati strutturati ----------
function restaurantLd(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': SITE + '/#ristorante',
    name: R.name,
    alternateName: 'Prato Roseto',
    description: TEXT[lang].about,
    url: SITE + '/',
    logo: SITE + '/logo.png',
    image: R.images,
    telephone: R.phone,
    email: R.email,
    foundingDate: R.founded,
    address: {
      '@type': 'PostalAddress',
      streetAddress: R.street,
      postalCode: R.postalCode,
      addressLocality: R.city,
      addressRegion: R.region,
      addressCountry: R.country,
    },
    hasMap: R.maps,
    servesCuisine: ['Romana', 'Italiana', 'Pizza', 'Carne alla brace', 'Pesce'],
    priceRange: '€€',
    currenciesAccepted: 'EUR',
    acceptsReservations: 'True',
    hasMenu: SITE + '/menu.html',
    openingHoursSpecification: HOURS.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
    // aperto dalle 00:00 alle 00:00 = chiuso tutto il giorno
    ...(inChiusura() && { specialOpeningHoursSpecification: [{ '@type': 'OpeningHoursSpecification', validFrom: CHIUSURA.da, validThrough: CHIUSURA.a, opens: '00:00', closes: '00:00' }] }),
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Forno a legna', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Asporto', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Giardino', value: true },
    ],
    // gli altri profili ufficiali: aiutano Google e le IA a capire che sono lo stesso ristorante
    sameAs: [
      R.instagram,
      'https://www.facebook.com/pratoroseto/',
      'https://www.tripadvisor.it/Restaurant_Review-g794660-d4156431-Reviews-Prato_Roseto-Formello_Province_of_Rome_Lazio.html',
    ],
  };
}

function menuLd(sections, lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': SITE + '/menu.html#menu',
    name: TEXT[lang].menuName + ' · ' + R.name,
    url: pageUrl('/menu.html', lang),
    inLanguage: lang,
    hasMenuSection: sections.map((s) => ({
      '@type': 'MenuSection',
      name: sectionTitle(s, lang),
      hasMenuItem: s.items.map((i) => {
        const item = { '@type': 'MenuItem', name: dishText(i, 'name', 'names', lang) };
        const d = dishText(i, 'description', 'descriptions', lang);
        if (d) item.description = d;
        if (typeof i.price === 'number') item.offers = { '@type': 'Offer', price: i.price.toFixed(2), priceCurrency: 'EUR' };
        return item;
      }),
    })),
  };
}

// Il menu in HTML semplice dentro <noscript>: lo leggono i programmi che non eseguono JavaScript
// (molte intelligenze artificiali). Chi visita il sito non lo vede.
function menuNoscript(sections, lang) {
  if (!sections.length) return '';
  return '<noscript><div class="menu-noscript">' + sections.map((s) =>
    '<section><h2>' + esc(sectionTitle(s, lang)) + '</h2><ul>' + s.items.map((i) => {
      const d = dishText(i, 'description', 'descriptions', lang);
      return '<li><strong>' + esc(dishText(i, 'name', 'names', lang)) + '</strong>' +
        (typeof i.price === 'number' ? ' — ' + esc(priceText(i.price)) : '') +
        (d ? '<br>' + esc(d) : '') + '</li>';
    }).join('') + '</ul></section>'
  ).join('') + '</div></noscript>';
}

// Le recensioni della home scritte direttamente nella pagina (visibili anche senza JavaScript).
// Stesso markup di renderReviews() in js/site.js.
const STARS = { it: 'stelle su 5', en: 'stars out of 5', fr: 'étoiles sur 5' };
async function reviewsHtml(lang) {
  try {
    const list = await Review.find({ visible: true }).sort({ order: 1, createdAt: -1 }).lean();
    return list.map((r) => {
      const n = Math.min(5, Math.max(1, r.rating || 5));
      return '<li class="review"><p class="review__stars" role="img" aria-label="' + n + ' ' + STARS[lang] + '">' +
        '★'.repeat(n) + '</p><blockquote class="review__text"><p>' + esc(r.text) + '</p></blockquote>' +
        '<p class="review__by">' + esc(r.author) + ' <span>· ' + esc(r.source || 'Google') + '</span></p></li>';
    }).join('');
  } catch (e) {
    console.error('SEO: recensioni non lette', e.message);
    return '';
  }
}

function headTags(p, lang, kind) {
  const T = TEXT[lang];
  const title = kind === 'menu' ? T.menuTitle : T.homeTitle;
  const desc = kind === 'menu' ? T.menuDesc : T.homeDesc;
  return [
    '<link rel="canonical" href="' + pageUrl(p, lang) + '">',
    ...LANGS.map((l) => '<link rel="alternate" hreflang="' + l + '" href="' + pageUrl(p, l) + '">'),
    '<link rel="alternate" hreflang="x-default" href="' + pageUrl(p, 'it') + '">',
    '<meta property="og:site_name" content="' + esc(R.name) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(desc) + '">',
    '<meta property="og:url" content="' + pageUrl(p, lang) + '">',
    '<meta property="og:image" content="' + R.image + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="675">',
    '<meta property="og:locale" content="' + LOCALE[lang] + '">',
    ...LANGS.filter((l) => l !== lang).map((l) => '<meta property="og:locale:alternate" content="' + LOCALE[l] + '">'),
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n    ');
}

// ---------- Pagine ----------
async function renderPage(file, p, kind, lang) {
  const T = TEXT[lang];
  let html = await fs.promises.readFile(path.join(ROOT, file), 'utf8');
  const title = kind === 'menu' ? T.menuTitle : T.homeTitle;
  const desc = kind === 'menu' ? T.menuDesc : T.homeDesc;
  html = html
    .replace(/<html lang="it">/, '<html lang="' + lang + '">')
    .replace(/(<title[^>]*>)[^<]*(<\/title>)/, '$1' + esc(title) + '$2')
    .replace(/(<meta name="description" content=")[^"]*(")/, '$1' + esc(desc) + '$2');

  let extra = headTags(p, lang, kind) + '\n    ' + jsonLd(restaurantLd(lang));
  if (kind === 'menu') {
    const sections = await getMenuSafe();
    if (sections.length) extra += '\n    ' + jsonLd(menuLd(sections, lang));
    html = html.replace('<div id="menu-sections"></div>', '<div id="menu-sections"></div>' + menuNoscript(sections, lang));
  }
  if (kind === 'home') html = html.replace('<!--RECENSIONI-->', await reviewsHtml(lang));
  return html.replace('</head>', '    ' + extra + '\n</head>');
}

function sendPage(file, p, kind) {
  return async (req, res) => {
    const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'it';
    try {
      const html = await renderPage(file, p, kind, lang);
      res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Language': lang });
      res.send(html);
    } catch (e) {
      console.error('SEO: pagina non preparata', e);
      res.sendFile(path.join(ROOT, file)); // in caso di problemi esce la pagina normale
    }
  };
}

// ---------- Pagine dedicate (solo italiano): pizzeria, feste ed eventi ----------
// Titolo e descrizione stanno nel file HTML; qui si aggiungono indirizzo ufficiale, anteprima
// social, scheda del ristorante, briciole di pane e le domande frequenti lette dai <details>.
const LANDING = [
  { file: 'pizzeria-formello.html', p: '/pizzeria-formello.html', name: 'Pizzeria a Formello', llms: 'pizza romana sottile e scrocchiarella al forno a legna, supplì fatti in casa (classici o alla nduja), anche da asporto. La pizza si trova ogni giorno a pranzo e a cena; il sabato e la domenica solo la sera' },
  { file: 'feste-eventi-formello.html', p: '/feste-eventi-formello.html', name: 'Feste ed eventi a Formello', llms: 'matrimoni, comunioni, cresime, battesimi, compleanni, diciottesimi, pizzate, cene aziendali; sala privata con musica, dj e allestimento; giardino in estate; menu su misura' },
];

const stripTags = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function faqLd(html, url) {
  const qa = [...html.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/details>/g)];
  if (!qa.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url,
    mainEntity: qa.map((m) => ({ '@type': 'Question', name: stripTags(m[1]), acceptedAnswer: { '@type': 'Answer', text: stripTags(m[2]) } })),
  };
}

function sendLanding(page) {
  return async (req, res) => {
    try {
      let html = await fs.promises.readFile(path.join(ROOT, page.file), 'utf8');
      const url = SITE + page.p;
      const title = stripTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || page.name);
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
      const crumbs = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ristorante Prato Roseto', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: page.name, item: url },
        ],
      };
      const faq = faqLd(html, url);
      const extra = [
        '<link rel="canonical" href="' + url + '">',
        '<meta property="og:site_name" content="' + esc(R.name) + '">',
        '<meta property="og:type" content="website">',
        '<meta property="og:title" content="' + esc(title) + '">',
        '<meta property="og:description" content="' + desc + '">',
        '<meta property="og:url" content="' + url + '">',
        '<meta property="og:image" content="' + R.image + '">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="675">',
        '<meta property="og:locale" content="it_IT">',
        '<meta name="twitter:card" content="summary_large_image">',
        jsonLd(restaurantLd('it')),
        jsonLd(crumbs),
      ].concat(faq ? [jsonLd(faq)] : []).join('\n    ');
      html = html.replace('</head>', '    ' + extra + '\n</head>');
      res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Language': 'it' });
      res.send(html);
    } catch (e) {
      console.error('SEO: pagina non preparata', e);
      res.sendFile(path.join(ROOT, page.file));
    }
  };
}

// ---------- robots.txt, sitemap.xml, llms.txt ----------
function robots(req, res) {
  res.type('text/plain').send([
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    '',
    'Sitemap: ' + SITE + '/sitemap.xml',
    '',
  ].join('\n'));
}

function sitemap(req, res) {
  const pages = [{ p: '/', prio: '1.0' }, { p: '/menu.html', prio: '0.9' }];
  const body = pages.map(({ p, prio }) => LANGS.map((lang) =>
    '  <url>\n    <loc>' + pageUrl(p, lang) + '</loc>\n' +
    LANGS.map((l) => '    <xhtml:link rel="alternate" hreflang="' + l + '" href="' + pageUrl(p, l) + '"/>\n').join('') +
    '    <xhtml:link rel="alternate" hreflang="x-default" href="' + pageUrl(p, 'it') + '"/>\n' +
    '    <changefreq>weekly</changefreq>\n    <priority>' + (lang === 'it' ? prio : '0.6') + '</priority>\n  </url>'
  ).join('\n')).join('\n') + '\n' + LANDING.map((pg) =>
    '  <url>\n    <loc>' + SITE + pg.p + '</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>'
  ).join('\n');
  res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + body + '\n</urlset>\n');
}

async function llms(req, res) {
  const sections = await getMenuSafe();
  const lines = [
    '# ' + R.name,
    '',
    '> ' + TEXT.it.about,
    '',
    '## Informazioni',
    '',
    '- Indirizzo: ' + R.street + ', ' + R.postalCode + ' ' + R.city + ' (' + R.region + '), Italia. Accanto al centro sportivo della Lazio, sulla strada per la zona industriale di Formello.',
    '- Telefono: ' + R.phone,
    '- WhatsApp: ' + R.whatsapp,
    '- Email: ' + R.email,
    '- Instagram: ' + R.instagram,
    '- Orari: lunedì 12:00–15:30; da martedì a domenica 12:00–15:30 e 19:00–23:00',
    ...(inChiusura() ? ['- Attenzione: ' + CHIUSURA.testo] : []),
    '- Prenotazioni: dal sito (' + SITE + '/#prenota), per telefono o su WhatsApp. Per gruppi oltre 8 persone meglio telefonare.',
    '- Servizi: pizza dal forno a legna, carne alla brace, asporto, tavola calda dal lunedì al venerdì, feste ed eventi (matrimoni, comunioni, compleanni, diciottesimi, pizzate, cene aziendali) con sala privata, musica e dj',
    '- Lingue del sito: italiano, inglese, francese',
    '',
    '## Pagine',
    '',
    '- [Home](' + SITE + '/): chi siamo, prenotazione, orari, dove siamo',
    '- [Menu](' + SITE + '/menu.html): il menu completo con i prezzi (anche in [English](' + SITE + '/menu.html?lang=en) e [Français](' + SITE + '/menu.html?lang=fr))',
    ...LANDING.map((pg) => '- [' + pg.name + '](' + SITE + pg.p + '): ' + pg.llms),
    '',
  ];
  if (sections.length) {
    lines.push('## Menu (prezzi in euro, aggiornato dal ristorante)', '');
    sections.forEach((s) => {
      lines.push('### ' + s.title, '');
      s.items.forEach((i) => {
        lines.push('- ' + i.name + (typeof i.price === 'number' ? ' — ' + priceText(i.price) : '') + (i.description ? ': ' + i.description : ''));
      });
      lines.push('');
    });
  }
  res.set('Cache-Control', 'no-cache').type('text/plain; charset=utf-8').send(lines.join('\n'));
}

// Da chiamare in server.js PRIMA dei file statici
function register(app) {
  app.get('/robots.txt', robots);
  app.get('/sitemap.xml', sitemap);
  app.get('/llms.txt', llms);
  app.get(['/', '/index.html'], sendPage('index.html', '/', 'home'));
  app.get('/menu.html', sendPage('menu.html', '/menu.html', 'menu'));
  LANDING.forEach((pg) => app.get(pg.p, sendLanding(pg)));
}

module.exports = { register };
