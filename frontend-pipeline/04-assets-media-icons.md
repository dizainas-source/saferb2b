# Assetų, media ir ikonų protokolas

Taikyk tik užduotyje paliestiems assetams. Vietinėms pataisoms remkis naudojamu failu ar naudotojo priedu. „Figma“ node, eksporto ir palyginimo veiksmus atlik tik maketo darbams pagal [užduoties maršrutą](00-routing.md). Patikrink, ar projekte jau yra tinkamas assetas pagal formą, variantą, spalvos semantiką ir proporcijas. Jei tinka, pernaudok.

## Ikonos

- Eksportuok matomą ikonos komponentą arba konteinerį kaip vientisą assetą, o ne pirmą rastą vidinį vektorių. Patikrink SVG root `viewBox`, plotį ir aukštį pagal Figma konteinerį.
- Neperpiešk ikonos ranka, nerink jos iš vidinių `path` ir nekeisk apytikriu bibliotekos atitikmeniu. Jei vientiso eksporto gauti neįmanoma, užfiksuok priežastį ir reikalingus node; apie būtiną alternatyvą pranešk naudotojui.
- Išsaugok Figma geometriją ir tinkamą DS spalvos vaidmenį. Suderinamumo pakeitimą daryk tik esant realiai būtinybei, išsaugok originalo kilmę ir dokumentuok pakeitimą.

## Media

- Atskirai užrašyk Figma matomą frame ir crop, source failo natūralius matmenis bei naršyklėje atvaizduojamą asseto ir konteinerio dydį. Natūralus ir frame dydžiai neprivalo sutapti: svarbūs jų santykis ir Figma naudojimo būdas.
- Išsaugok proporcijas, skaidrias paraštes, kaukes ir crop pagal dizainą. Prieš keisdamas wrapper, `object-fit` ar `object-position`, patikrink, ar naudotas teisingas source ir eksportuotas node.
- Galutiniame kode naudok projekto assetą arba projekto patvirtintą ilgalaikį assetų šaltinį, niekada laikiną Figma MCP URL ar screenshot kaip UI pakaitalą.

## Patikra

Naršyklėje įsitikink, kad assetas realiai matomas, turi nenulinius matmenis, atitinka variantą ir nėra iškraipytas. Vaizdams patikrink `currentSrc`, `naturalWidth`, `naturalHeight`, rendered ir konteinerio matmenis, `object-fit` bei `object-position`, kai jie taikomi. Ikonoms palygink Figma konteinerį, SVG root ir rendered geometriją; patikrink spalvą bei aktualias būsenas. Kitiems assetų naudojimo būdams taikyk atitinkamą lygiavertę patikrą.

Rezultate nurodyk Figma node, asseto šaltinį ir reikšmingus matmenis; jei ko nors patikrinti nepavyko, nurodyk likusią riziką.

Paveikslėlių ir animuotų vizualų raiškos, suliejimo bei sluoksnių sutapimo patikrai taikyk [06-visual-quality](06-visual-quality.md).
