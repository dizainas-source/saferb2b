// Static pages are generated at build time; all content remains in the HTML.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const header = homepage.match(/<header class="header wrap">[\s\S]*?<\/header>/)[0].replace('href="#top"', 'href="index.html"');
const contact = homepage.match(/<section class="contact"[\s\S]*?<\/section>/)[0];
const footer = homepage.match(/<footer class="footer">[\s\S]*?<\/footer>\s*<a class="footer__back-to-top"[\s\S]*?<\/a>/)[0].replace('href="#top"', 'href="index.html"');
function serviceHeroMotion({ heroHoldTime, heroStartTime }) {
  const playbackMode = heroHoldTime ? ` data-hold-time="${heroHoldTime}"` : ' loop';
  const startTime = heroStartTime ? ` data-start-time="${heroStartTime}"` : '';
  return `<div class="service-hero__motion"><video muted playsinline${playbackMode}${startTime} preload="none" data-src="assets/video/service-hero.mp4" data-playback-rate="1.25"></video></div>`;
}

const previewBase = 'https://dizainas-source.github.io/saferb2b/';
function socialMetadata(title, description, page) {
  return `<link rel="icon" type="image/png" sizes="512x512" href="assets/images/favicon.png?v=2"><link rel="apple-touch-icon" href="assets/images/favicon.png?v=2"><meta property="og:type" content="website"><meta property="og:site_name" content="SaferB2B"><meta property="og:locale" content="lt_LT"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${previewBase}${page}"><meta property="og:image" content="${previewBase}assets/images/open-graph.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="SaferB2B logotipas šalia mėlyno stiklo bokšto"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${previewBase}assets/images/open-graph.png?v=2">`;
}

// Separate image fields let each service acquire its own artwork later.
const services = {
  safercode: {
    title: 'SaferCode',
    subtitle: 'Saugumo ir atsparumo didinimo sprendimas, skirtas internetinėms sistemoms bei tinklalapiams.',
    description: 'Kūrėme SaferCode Jūsų sistemų saugumui užtikrinti',
    cardDescription: 'Saugumo ir atsparumo didinimo sprendimas, skirtas internetinėms sistemoms bei tinklalapiams.',
    heroImage: 'assets/images/service-hero-export.png',
    heroPictureBreakpoint: '90rem',
    mobileFooterImage: 'assets/images/safercode-footer-visual.png',
    cardImage: 'assets/images/service-card-figma-new.png'
  },
  saferai: {
    title: 'SaferAI', subtitle: 'Saugesnis dirbtinio intelekto modelių naudojimas',
    heroHoldTime: 6.25, heroStartTime: 1,
    description: 'SaferAI – infrastruktūros sprendimas, skirtas saugesniam dirbtinio intelekto (AI) įrankių naudojimui ir privačių duomenų apsaugai, integruojant AI sprendimus į Jūsų naudojamas sistemas.',
    cardDescription: 'Saugesnis dirbtinio intelekto modelių naudojimas',
    heroImage: 'assets/images/service-hero-export.png', cardImage: 'assets/images/service-card-figma-new.png'
  },
  saferuptime: {
    title: 'SaferUptime', subtitle: 'Sistemų veikimo užtikrinimas ir atstatymas kritinėse situacijose',
    description: 'SaferUptime – infrastruktūros sprendimas, skirtas tinklalapių ir internetinių sistemų veikimui atkurti bei tęstinumui užtikrinti kritinėse situacijose, kai įprasti serveriai negali veikti stabiliai.',
    cardDescription: 'Sistemų veikimo užtikrinimas ir atstatymas kritinėse situacijose',
    heroImage: 'assets/images/service-hero-export.png', cardImage: 'assets/images/service-card-figma-new.png'
  }
};

function card({ title, description, showButton = true, image, href, groupText }) {
  const text = `<h2>${title}</h2><p>${description}</p>`;
  const content = groupText ? `<div class="service-card__text">${text}</div>` : text;
  const isSaferCode = href === 'safercode.html';
  const isSaferUptime = href === 'saferuptime.html';
  const isSaferAI = href === 'saferai.html';
  const visual = isSaferCode ? `<div class="service-card__shield-view" data-effect="safercode"><img src="assets/images/service-card-rim-base.webp" alt=""><canvas></canvas></div>` : isSaferUptime ? `<img class="service-card__uptime-base" src="assets/images/service-card-uptime-base.webp" alt=""><canvas class="service-card__uptime-still"></canvas><canvas class="service-card__uptime-canvas"></canvas>` : isSaferAI ? `<img class="service-card__ai-base" src="assets/images/service-card-ai-base.png" alt=""><canvas class="service-card__ai-still"></canvas><canvas class="service-card__ai-canvas"></canvas>` : `<img src="${image}" alt="">`;
  return `<article class="service-card"><div class="service-card__content">${content}${showButton ? `<a class="button" href="${href}">Sužinok daugiau <span class="button__icon"><img src="assets/images/arrow.svg" alt=""></span></a>` : ''}</div><div class="service-card__image${isSaferCode ? ' service-card__image--safercode' : ''}${isSaferUptime ? ' service-card__image--uptime' : ''}${isSaferAI ? ' service-card__image--ai' : ''}" aria-hidden="true">${visual}</div></article>`;
}

for (const [slug, service] of Object.entries(services)) {
  const cards = Object.entries(services).filter(([key]) => key !== slug).map(([key, item]) => card({
    title: item.title,
    description: item.cardDescription,
    image: item.cardImage,
    href: `${key}.html`,
    groupText: true
  })).join('\n');
  const serviceHeader = header.replace(`href="${slug}.html"`, `href="${slug}.html" aria-current="page"`);
  const serviceClass = `service-page service-page--${slug}`;
  const heroImage = `<img class="service-hero__column" src="${service.heroImage}" alt="">`;
  const heroPictureBreakpoint = service.heroPictureBreakpoint ?? '75rem';
  const heroArt = `<picture><source media="(max-width: ${heroPictureBreakpoint})" srcset="assets/images/service-hero-visual-figma.png">${heroImage}</picture>`;
  const responsiveHero = '<picture><source media="(max-width: 56.25rem)" srcset="assets/images/service-hero-mobile.png"><img src="assets/images/saferai-hero-edges.png" alt=""></picture>';
  const aiEdges = slug === 'saferai' ? `<div class="service-hero__ai-edges" aria-hidden="true">${responsiveHero}<canvas></canvas></div>` : '';
  const serviceEffect = slug !== 'saferai' ? `<div class="service-hero__effect" data-effect="${slug}" aria-hidden="true">${responsiveHero}${slug === 'saferuptime' ? '<span class="service-hero__effect-shade"></span>' : ''}<canvas></canvas></div>` : '';
  const serviceFooter = service.mobileFooterImage
    ? footer.replace(/<img class="footer__visual-image"[^>]*>/, image => `<picture><source media="(max-width: 48rem)" srcset="${service.mobileFooterImage}">${image}</picture>`)
    : footer;
  const html = `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${service.subtitle}"><title>${service.title} – SaferB2B</title>${socialMetadata(`${service.title} – SaferB2B`, service.subtitle, `${slug}.html`)}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:ital,wght@1,400;1,600&family=Saira:wght@300;400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/app.css"><script src="assets/js/menu.js" defer></script><script src="assets/js/section-gestures.js" defer></script><script src="assets/js/navigation.js?v=3" defer></script><script src="assets/js/contact-form.js" defer></script></head>
<body class="${serviceClass}">${serviceHeader}<main><section class="service-hero"><div class="service-hero__media" aria-hidden="true"><div class="service-hero__art">${heroArt}</div>${serviceHeroMotion(service)}${aiEdges}${serviceEffect}</div><div class="wrap service-hero__inner"><div class="service-hero__copy"><h1>${service.title}</h1><p class="service-hero__subtitle">${service.subtitle}</p><p class="service-hero__description">${service.description}</p></div></div></section><section class="service-cards wrap" aria-label="Kitos paslaugos">${cards}</section>${contact}</main>${serviceFooter}<script src="assets/js/service-hero-video.js" defer></script><script src="assets/js/saferai-cube-sample.js" defer></script><script src="assets/js/saferai-cube.js" defer></script><script src="assets/js/${slug === 'saferai' ? 'saferai-hero-edges' : 'service-card-ai'}.js" defer></script><script src="assets/js/service-card-uptime.js" defer></script><script src="assets/js/service-hero-effects.js" defer></script></body></html>\n`;
  fs.writeFileSync(path.join(root, `${slug}.html`), html);
}

const contactVariant = contact.replace('<h2><span>Kaip užsisakyti</span><strong>SaferB2B</strong></h2>', '<h2>Susisiekite tiesiogiai</h2>');
const contactHeader = header.replace('href="kontaktai.html">Kontaktai', 'href="kontaktai.html" aria-current="page">Kontaktai');
const contactPage = `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Susisiekite su SaferB2B"><title>Kontaktai – SaferB2B</title>${socialMetadata('Kontaktai – SaferB2B', 'Susisiekite su SaferB2B', 'kontaktai.html')}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:ital,wght@1,400;1,600&family=Saira:wght@300;400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/app.css"><script src="assets/js/menu.js" defer></script><script src="assets/js/navigation.js?v=2" defer></script><script src="assets/js/contact-form.js" defer></script></head>
<body class="contact-page">${contactHeader}<main><section class="contact-page__intro"><div class="wrap"><h1>Kontaktai</h1></div></section>${contactVariant}</main>${footer}</body></html>\n`;
fs.writeFileSync(path.join(root, 'kontaktai.html'), contactPage);

const aboutFooter = footer.replace(/<img class="footer__visual-image"[^>]*>/, image => `<picture><source media="(max-width: 48rem)" srcset="assets/images/safercode-footer-visual.png">${image}</picture>`);
const aboutHeader = header.replace('href="apie.html">Apie SaferB2B', 'href="apie.html" aria-current="page">Apie SaferB2B');
const aboutApproach = `<section class="about-approach" aria-labelledby="about-approach-title">
  <div class="about-approach__visual" aria-hidden="true">
    <picture>
      <source media="(max-width: 60rem)" srcset="assets/images/about-approach-mobile-motion.png">
      <img src="assets/images/about-approach-motion.png" alt="">
    </picture>
    <canvas class="about-approach__motion"></canvas>
  </div>
  <div class="about-approach__content">
    <div class="about-approach__intro">
      <h2 id="about-approach-title">Mūsų požiūris</h2>
      <p class="about-approach__lead">Vertiname ilgalaikį bendradarbiavimą, aiškią komunikaciją ir atsakingą požiūrį į klientų sistemų saugumą bei duomenų apsaugą.</p>
    </div>
    <div class="about-approach__details">
      <p>Mūsų techninė komanda kuria ir diegia sprendimus, atsižvelgdama į kiekvienos įmonės veiklos specifiką, naudojamas sistemas ir darbo procesus.</p>
      <aside class="about-approach__card">
        <h3>Su kuo dirbame</h3>
        <p>Dirbame tiek su įmonėmis, turinčiomis savo programuotojų komandą, tiek su verslais, kuriems reikalinga išorinė techninė pagalba.</p>
      </aside>
    </div>
  </div>
</section>`;
const aboutPage = `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Sužinokite apie SaferB2B požiūrį į sistemų saugumą ir bendradarbiavimą."><title>Apie SaferB2B – SaferB2B</title>${socialMetadata('Apie SaferB2B – SaferB2B', 'Sužinokite apie SaferB2B požiūrį į sistemų saugumą ir bendradarbiavimą.', 'apie.html')}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:ital,wght@1,400;1,600&family=Saira:wght@300;400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/app.css"><script src="assets/js/menu.js" defer></script><script src="assets/js/section-gestures.js" defer></script><script src="assets/js/navigation.js?v=3" defer></script><script src="assets/js/contact-form.js" defer></script></head>
<body class="about-page">${aboutHeader}<main><section class="about-hero"><div class="about-hero__art"><div class="about-hero__image" data-safer-columns><img src="assets/images/about-hero-columns.png" alt=""></div><img class="about-hero__cover about-hero__cover--top" src="assets/images/about-cover-top.png" alt=""><img class="about-hero__cover about-hero__cover--bottom" src="assets/images/about-cover-bottom.png" alt=""></div><div class="wrap about-hero__inner"><h1>Apie<br class="about-hero__break"> SaferB2B</h1><p class="about-hero__subtitle">Saugumo ir atsparumo didinimo sprendimas, skirtas internetinėms sistemoms bei tinklalapiams.</p><p class="about-hero__description">Kūrėme SaferCode Jūsų sistemų saugumui užtikrinti</p></div></section>
${aboutApproach}
${contact}</main>${aboutFooter}<script src="assets/js/about-approach-motion.js" defer></script><script src="assets/js/about-hero-columns.js" defer></script></body></html>\n`;
fs.writeFileSync(path.join(root, 'apie.html'), aboutPage);

const privacyPage = `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Informacija apie asmens duomenis susisiekiant su SaferB2B."><title>Privatumo politika – SaferB2B</title>${socialMetadata('Privatumo politika – SaferB2B', 'Informacija apie asmens duomenis susisiekiant su SaferB2B.', 'privatumo-politika.html')}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:ital,wght@1,400;1,600&family=Saira:wght@300;400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/app.css"><script src="assets/js/menu.js" defer></script><script src="assets/js/navigation.js?v=2" defer></script></head>
<body class="privacy-page">${header}<main><article class="privacy wrap"><h1>Privatumo politika</h1><p>Šiame puslapyje pateikiama informacija apie duomenis, kuriuos pateikiate susisiekdami su SaferB2B.</p><h2>Susisiekimas</h2><p>Kontaktų formoje galite pateikti savo vardą, el. pašto adresą ir žinutę. Pateikti duomenys naudojami atsakyti į jūsų užklausą ir su ja susijusiai komunikacijai.</p><p>Pateikiant formą atidaroma jūsų įrenginio el. pašto programa. Užklausą taip pat galite siųsti tiesiogiai el. paštu <a href="mailto:info@saferb2b.lt">info@saferb2b.lt</a>.</p><h2>Klausimai apie jūsų duomenis</h2><p>Jei turite klausimų apie savo asmens duomenis, susisiekite su mumis el. paštu <a href="mailto:info@saferb2b.lt">info@saferb2b.lt</a>.</p><a class="button privacy__back" href="index.html"><span class="button__icon"><img src="assets/images/arrow.svg" alt=""></span>Grįžti į pagrindinį</a></article></main>${footer}</body></html>\n`;
fs.writeFileSync(path.join(root, 'privatumo-politika.html'), privacyPage);
