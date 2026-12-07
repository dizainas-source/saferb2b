# SaferB2B projekto adapteris

- Projektas: SaferB2B svetainė; tai nėra OpenCart ar parduotuvės projektas.
- Figma: [SaferB2B](https://www.figma.com/design/oFUnOn0i00uMgw6FhJwHX2/SaferB2B?node-id=6188-315). Nuoroda nurodo puslapį, todėl konkrečiai užduočiai reikia pasirinkti tikslų frame arba komponentą.
- DS paieškoje aptikta Enternet 2026 biblioteka; naudojamo komponento faktinę tokenų ir stilių kilmę patvirtink konkrečiame node.
- Apžiūrėtuose komponentuose yra 1920 ir 380 arba 390 px dizaino variantai. Tai nėra visų komponentų ar breakpointų garantija.
- Stack: statinis HTML, SCSS ir JavaScript. Šaltiniai: `index.html`, `components.html`, `assets/scss/` ir `assets/js/`; assetai: `assets/images/`.
- Figma fontų ir spalvų tokenai: `assets/scss/design-system/`, naudojimas ir režimų prielaidos aprašytos ten esančiame README. SCSS entrypoint: `assets/scss/app.scss`; CSS build: `npm run build` → `assets/css/app.css`.
- Lokali peržiūra: projekto `index.html` arba `components.html`. Atskiri lint ir test scenarijai kol kas nenurodyti.
- Vietines taisykles žr. [AGENTS.md](../AGENTS.md). Naujo stacko ar build kelio nesugalvok kaip esamo fakto.
