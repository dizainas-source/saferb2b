# Frontend kodo architektūra

Taikyk kuriant arba keičiant frontend kodą. Prieš darbą išsiaiškink esamą stack, failų struktūrą ir build kelią; laikykis AGENTS.md ir adapterio. Nepristatyk dar nepatvirtintų įrankių kaip jau veikiančių.

## SCSS ir kompiliavimas

- Stilius rašyk projekto SCSS šaltiniuose, suskirstytuose pagal esamą architektūrą. Tokenus ir bendras pagalbines taisykles laikyk jiems skirtame bendrame sluoksnyje, o komponentų ir puslapių stilius — prie atitinkamo savininko.
- Naujus SCSS partialus prijunk prie esamo pagrindinio SCSS entrypointo pagal projekto tvarką. Build generuoja CSS į nustatytą išvestį (pvz., `app.css`); nekurk papildomų entrypointų ir neredaguok sugeneruoto CSS ranka.
- Jei projektas dar neturi SCSS entrypointo ar build proceso, nepateik jų kaip egzistuojančių. Jų įrengimą ir priklausomybes pasirink pagal užduoties apimtį, projekto taisykles ir suderintą technologiją. Užrašyk realius kelius bei komandas adapteryje.
- Naudok esamus DS tokenus ir projekto rem taisykles. Ribok selektorių poveikį, venk nereikalingo specifiškumo ir pasikartojančių breakpointų. Globalius pakeitimus vertink pagal visus jų naudotojus.

## Komponentai ir turinys

- Ieškok esamų komponentų ir jų variantų; bendrus valdiklius, korteles ir pasikartojančias sekcijas kurk kaip pakartotinai naudojamus vienetus pagal pasirinkto stack konvencijas. Naują abstrakciją pagrįsk realiu bendrumu; vienkartinį variantą laikyk lokaliai.
- Atskirk turinį, struktūrą, stilių ir elgesį tiek, kiek leidžia pasirinktas stack. Išlaikyk aiškius komponentų pavadinimus, ribotas atsakomybes, semantinį HTML ir prieinamą sąveiką.
- Statiniame HTML kataloge žinomą matomą turinį rašyk tiesiai HTML, o JavaScript naudok elgesiui, kaip reikalauja projekto AGENTS.md. Kitų renderinimo būdų neprimetinėk: laikykis konkretaus projekto architektūros.
- Išsaugok esamus duomenų ir sąveikos kontraktus, venk nereikalingų priklausomybių ir globalių šalutinių poveikių. Neįgyvendink naujo elgesio vien dėl vizualaus pakeitimo.

## Patikra

Po pakeitimų paleisk nustatytą build ir aktualius lint ar testus; patvirtink, kad naršyklė rodo naują CSS. Peržiūrėk diff dėl dublikatų, netinkamų hardcode ir netyčinių globalių pakeitimų. Toliau taikyk 03-validation pagal užduoties lygį; nežinomas ar neveikiančias komandas ir nepatikrintą riziką nurodyk ataskaitoje.
