// Static pages are generated at build time; all content remains in the HTML.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const header = homepage.match(/<header class="header wrap">[\s\S]*?<\/header>/)[0].replace('href="#top"', 'href="index.html"');
const contact = homepage.match(/<section class="contact"[\s\S]*?<\/section>/)[0];
const footer = homepage.match(/<footer class="footer">[\s\S]*?<\/footer>/)[0].replace('href="#top"', 'href="index.html"');

// Separate image fields let each service acquire its own artwork later.
const services = {
  safercode: {
    title: 'SaferCode',
    subtitle: 'Saugumo ir atsparumo didinimo sprendimas, skirtas internetinėms sistemoms bei tinklalapiams.',
    description: 'Kūrėme SaferCode Jūsų sistemų saugumui užtikrinti',
    cardDescription: 'Saugumo ir atsparumo didinimo sprendimas, skirtas internetinėms sistemoms bei tinklalapiams.',
    heroImage: 'assets/images/service-hero-visual-figma.png', cardImage: 'assets/images/service-card-figma-new.png'
  },
  saferai: {
    title: 'SaferAI', subtitle: 'Saugesnis dirbtinio intelekto modelių naudojimas',
    description: 'SaferAI – infrastruktūros sprendimas, skirtas saugesniam dirbtinio intelekto (AI) įrankių naudojimui ir privačių duomenų apsaugai, integruojant AI sprendimus į Jūsų naudojamas sistemas.',
    cardDescription: 'Saugesnis dirbtinio intelekto modelių naudojimas',
    heroImage: 'assets/images/service-hero-visual-figma.png', cardImage: 'assets/images/service-card-figma-new.png'
  },
  saferuptime: {
    title: 'SaferUptime', subtitle: 'Sistemų veikimo užtikrinimas ir atstatymas kritinėse situacijose',
    description: 'SaferUptime – infrastruktūros sprendimas, skirtas tinklalapių ir internetinių sistemų veikimui atkurti bei tęstinumui užtikrinti kritinėse situacijose, kai įprasti serveriai negali veikti stabiliai.',
    cardDescription: 'Sistemų veikimo užtikrinimas ir atstatymas kritinėse situacijose',
    heroImage: 'assets/images/service-hero-visual-figma.png', cardImage: 'assets/images/service-card-figma-new.png'
  }
};

function card({ title, description, showButton = true, image, href }) {
  return `<article class="service-card"><div class="service-card__content"><h2>${title}</h2><p>${description}</p>${showButton ? `<a class="button" href="${href}">Sužinok daugiau <span class="button__icon"><img src="assets/images/arrow.svg" alt=""></span></a>` : ''}</div><div class="service-card__image" aria-hidden="true"><img src="${image}" alt=""></div></article>`;
}

for (const [slug, service] of Object.entries(services)) {
  const cards = Object.entries(services).filter(([key]) => key !== slug).map(([key, item]) => card({ title: item.title, description: item.cardDescription, image: item.cardImage, href: `${key}.html` })).join('\n');
  const serviceHeader = header.replace(`href="${slug}.html"`, `href="${slug}.html" aria-current="page"`);
  const html = `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${service.subtitle}"><title>${service.title} – SaferB2B</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:ital,wght@1,400;1,600&family=Saira:wght@300;400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/app.css"><script src="assets/js/navigation.js" defer></script><script src="assets/js/contact-form.js" defer></script></head>
<body class="service-page">${serviceHeader}<main><section class="service-hero"><div class="service-hero__art" aria-hidden="true"><img class="service-hero__lines" src="assets/images/service-hero-light-figma.png" alt=""><img class="service-hero__column" src="${service.heroImage}" alt=""></div><div class="wrap service-hero__inner"><h1>${service.title}</h1><p class="service-hero__subtitle">${service.subtitle}</p><p class="service-hero__description">${service.description}</p></div></section><section class="service-cards wrap" aria-label="Kitos paslaugos">${cards}</section>${contact}</main>${footer}</body></html>\n`;
  fs.writeFileSync(path.join(root, `${slug}.html`), html);
}

const contactVariant = contact.replace('<h2><span>Kaip užsisakyti</span><strong>SaferB2B</strong></h2>', '<h2>Susisiekite tiesiogiai</h2>');
const contactHeader = header.replace('href="kontaktai.html">Kontaktai', 'href="kontaktai.html" aria-current="page">Kontaktai');
const contactPage = `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Susisiekite su SaferB2B"><title>Kontaktai – SaferB2B</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:ital,wght@1,400;1,600&family=Saira:wght@300;400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/app.css"><script src="assets/js/navigation.js" defer></script><script src="assets/js/contact-form.js" defer></script></head>
<body class="contact-page">${contactHeader}<main><section class="contact-page__intro"><div class="wrap"><h1>Kontaktai</h1></div></section>${contactVariant}</main>${footer}</body></html>\n`;
fs.writeFileSync(path.join(root, 'kontaktai.html'), contactPage);
