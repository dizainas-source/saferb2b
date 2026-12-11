---
name: saferb2b-design-system
description: Sutikrina SaferB2B tipografijos tokenus su vietine Figma Font kolekcija, sinchronizuoja SCSS ir patikrina naršyklėje. Naudok, kai prašoma patikrinti arba atnaujinti projekto tipografijos tokenus ir jų naudojimą.
---

# SaferB2B tipografijos sinchronizavimas

1. Rask projekto Figma failą per [projekto adapterį](../project-adapter.md). Per Figma MCP nuskaityk vietinę `Font` kolekciją su visais režimais. Susijusiems komponentams patikrink vietinių `Text Styles` sąsajas ir faktinį režimą.
2. Eksportuok kolekciją į laikiną JSON pagal [projekto tipografijos dokumentaciją](../../assets/scss/design-system/README.md). Paleisk `npm run check:figma-fonts -- <kelias-iki-eksporto>`. Jei režimas pervadintas ar padalintas, atskirk režimų struktūros skirtumą nuo realių reikšmių skirtumų.
3. Sinchronizuok `assets/scss/design-system/_typography.scss` ir `figma-fonts.snapshot.json` pagal gyvą Figma šaltinį. Kiekvienas atskiras režimas yra atskaitos taškas. Išlaikyk projekto interpoliaciją tarp taškų, esamus stilių pavadinimus ir `rem` vienetus. Jei keičiasi tik tokeno reikšmė, nekeisk komponento stiliaus vietiniu perrašymu. Figma failą redaguok tik gavęs atskirą prašymą.
4. Paleisk `npm run build` ir pakartok tokenų palyginimą su tuo pačiu eksportu. Per Chrome DevTools MCP atverk lokalius HTML failus ir patikrink tokenų rezultatus ties 1336, 834 ir 390 px arba naudotojo nurodytais pločiais. Pamatuok aktualių antraščių ir aprašymų dydžius bei eilučių aukščius, patikrink teksto sutalpinimą. Jei keitei interpoliaciją, patikrink ir gretimus atskaitos taškus. Laikykis [projekto naršyklės patikros taisyklių](../03-validation.md).

Trumpai įvardyk pakeistus tokenus, patikrintus puslapius ir pločius. Jei gyvas Figma šaltinis neprieinamas, nurodyk, ką pavyko patikrinti pagal vietinę kopiją.
