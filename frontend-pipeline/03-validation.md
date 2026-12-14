# Validacija ir užbaigimas

Po galutinio pakeitimo paleisk projekte taikomą build ir tikslines patikras. Atidaryk tikrą paveiktą puslapį ir įsitikink, kad rodomas naujausias rezultatas. Palygink geometriją, tekstą, tipografiją, spalvas, tarpus, vaizdus ir būsenas su naudotojo prašymu ir ankstesniu naršyklės vaizdu. Visas „Figma“ patikras ir node ataskaitas taikyk tik maketo darbams pagal [užduoties maršrutą](00-routing.md).

Lengvai patikrai tikrink paveiktą elementą desktop ir mobile. Layout patikrai pridėk turimus Figma variantus, tarpinius ir siaurus viewportus, overflow, clipping ir persidengimus. Pilnai patikrai papildomai atlik realią pakeistą sąveiką ar srautą. Atitinkamai tikrink focus, hover, disabled ir error būsenas.

Media atveju tikrink source, natural ir rendered dydžius bei crop elgesį. Jei randi su užduotimi susijusį neatitikimą, pataisyk ir pakartok patikrą. Prieš baigdamas patikrink diff ir projekto turimus lint/test įrankius.

Kai keičiamas paveikslėlis, animuotas vizualas arba tiriamas blur, vykdyk ir [vizualų kokybės patikrą](06-visual-quality.md): palygink tikrą source su galutine naršyklės būsena, įskaitant naudojamą DPR ir animacijos sluoksnius.

Interaktyviems pakeitimams patikrink klaviatūros navigaciją, matomą focus ir paveiktas hover, disabled, loading bei error būsenas, kiek jos egzistuoja užduotyje. Tipografijos pakeitimams palygink computed font family, weight, size, line-height, letter-spacing, teksto laužymą ir naudojamų kalbų simbolius. Assetų detales žr. [protokole](04-assets-media-icons.md).

Pateik, kas pakeista, kokiu Figma node ir DS remtasi, kokios komandos ir viewportai patikrinti, kas liko nepatikrinta ir kokia rizika. Neteik darbo kaip visiškai patikrinto, jei reikalinga patikra nebuvo atlikta.

Figma darbo užbaigimo vartai: kiekvienai prašytai būsenai atskirai palygink tikslų Figma screenshot su paskutinio build naršyklės screenshot tuo pačiu viewportu; vien koordinatės ar DOM neįrodo vizualaus atitikimo. Patikrink logotipą, kiekvieną ikoną, media, tekstą ir būseną. Rastus scope neatitikimus taisyk ir kartok palyginimą. Neapibrėžtą ar praleistą patikrą bei likusį neatitikimą įvardyk kaip nebaigtą darbą, o ne sėkmingą completion gate.
