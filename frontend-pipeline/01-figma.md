# Figma analizė

Gauk tikslų prašomą node ir jo screenshot per Figma MCP. Jei pateiktas puslapis ar didelė grupė, nustatyk konkretų įgyvendinamą frame ir būseną. Užrašyk komponentus, matmenis, auto-layout, tipografiją, spalvų tokenus, assetus, būsenas ir turimus responsive variantus. Patikrink susijusius DS komponentus ir stilius; sugeneruotą kodą laikyk pagalbine informacija.

Susiek Figma elementus su esama projekto struktūra. Patikrink esamus identiškus assetus; prireikus eksportuok tinkamą matomą ikonų konteinerį ar media. Neišgalvok trūkstamų dizaino reikšmių ir nenaudok laikino Figma URL galutiniame kode.

Assetams taikyk [eksporto ir patikros protokolą](04-assets-media-icons.md). Jei prieigos ar dizaino įrodymo nepakanka, nurodyk apribojimą ir nepateik prielaidos kaip patvirtinto Figma fakto.

Tik naudotojui aiškiai paprašius patikrinti šriftų dizaino sistemą, palygink dabartinę Font kolekciją su projekto tokenų snapshot pagal `assets/scss/design-system/README.md`. Jei yra naujų, pakeistų ar pašalintų reikšmių, atnaujink bendrus SCSS tokenus ir snapshot, tada patikrink paveiktus viewportus. Jei Figma neprieinama, apie tai aiškiai pranešk.
