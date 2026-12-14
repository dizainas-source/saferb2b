# Užduoties maršrutas

Agentui: šis failas yra įėjimo taškas, o ne nurodymas visada vykdyti visą pipeline. Pirmiausia perskaityk projekto AGENTS.md ir adapterį, tada atsirink tik užduočiai reikalingus etapus:

## Ar užduočiai reikia „Figma“?

Šį sprendimą priima pats užduotį vykdantis agentas prieš bet kokią „Figma“ užklausą, įskaitant sesijos atidarymą ir metaduomenis.

1. Jei naudotojas prašo dirbti be „Figma“, naudok tik pateiktus šaltinius, projekto failus ir naršyklę.
2. Jei prašoma analizuoti, keisti ar įgyvendinti konkretų „Figma“ maketą, palyginti su juo arba sinchronizuoti jo tokenus, taikyk 01-figma tik tai užduoties daliai.
3. Kitais atvejais dirbk tiesiai kode. Naršyklės komentarui, ekrano nuotraukai, tarpų, teksto ar animacijos pataisai pakanka vietinės patikros. Adapterio nuoroda, senas pokalbio kontekstas ar žodis „dizainas“ savaime nėra prašymas atidaryti „Figma“.

Visuose tolesniuose etapuose „Figma“ veiksmus atlik tik 2 atveju. Pavyzdžiui, prašymui „sulygiuok švytėjimą su kolonų briaunomis“ matuok vietinį vaizdą ir animacijos sluoksnį naršyklėje. Prašymui „palygink su šiuo Figma frame“ naudok nurodytą maketą.

## Etapai

| Užduotis | Skaityk ir vykdyk |
| --- | --- |
| Klausimas, analizė ar review be keitimų | Tik šį maršrutą ir analizei aktualius etapus; nieko neimplementuok. |
| Figma analizė be implementacijos | 01-figma; pateik išvadas, build ir naršyklės implementacijos patikros nereikia. |
| Izoliuotas UI ar browser komentaro pakeitimas | Šio failo scope taisyklės, 00-ds-reuse, 02-implementation ir lengva 03-validation. |
| Layout ar responsive | 00-ds-reuse, 00-responsive, 02-implementation ir layout 03-validation. |
| Naujas komponentas arba ekranas iš Figma | 01-figma, 00-ds-reuse, pagal poreikį 00-responsive, 02-implementation ir 03-validation. |
| Elgesio, formos ar duomenų pakeitimas | Susiję įgyvendinimo etapai ir pilna 03-validation, įskaitant realų paveiktą srautą. |
| Paveikslėlis, video, animuotas vizualas ar pranešimas apie blur / crop | 04-assets-media-icons ir 06-visual-quality; jei keičiamas tik vizualas, netikrink nesusijusių etapų. |
| DS šriftų patikra | Tikrink vietinius tokenus ir naršyklės stilius. Jei prašoma palyginti su „Figma“ ar sinchronizuoti, taikyk `saferb2b-design-system/SKILL.md`. |
| Tik validacija | 03-validation ir tik tiek konteksto, kiek reikia nustatyti tikslą bei referenciją; nekeisk kodo, nebent to prašoma. |

Jei darbas liečia ikoną, paveikslėlį ar kitą media, papildomai skaityk [assetų protokolą](04-assets-media-icons.md), o vaizdo kokybei ir animacijos sluoksniams – [vizualų kokybės patikrą](06-visual-quality.md). Jei liečia tipografiją ar interaktyvias būsenas, taikyk atitinkamas 02 ir 03 etapų patikras. Vien analizės užduočiai rink tik jai reikalingus įrodymus.

Kuriant ar keičiant frontend kodą skaityk [frontend kodo architektūrą](05-frontend-code.md); vien analizei ar tik validacijai jos vykdyti nereikia.

Jei naudotojas prašo konkretaus etapo, vykdyk jį ir būtinas jo sąlygas, neišplėsdamas darbo į likusius etapus. Figma, build ir naršyklės patikros taikomos tik kai jos aktualios užduočiai; praleistas reikalingas patikras ir riziką nurodyk. Agentų ar subagentų nekviesk automatiškai: laikykis aktyvių delegavimo taisyklių ir naudotojo nurodymų.

Užrašyk prašomą rezultatą, puslapį, būseną, kalbą ir žinomą viewportą. Perskaityk projekto taisykles ir adapterį, surask esamus susijusius komponentus, tokenus ir assetus. Nustatyk, ar keičiamas tik vaizdas, ar ir elgesys; saugok esamus duomenų ir sąveikos kontraktus.

Browser komentaro atveju nustatyk mažiausią paveiktą elementą ir sąmoningai nekeičiamas gretimas sritis. Po darbo peržiūrėk diff dėl scope išplėtimo.

Pasirink patikrą pagal riziką: lengva (izoliuotas vizualus pakeitimas), layout (struktūra arba responsive) arba pilna (sąveika, forma, duomenys ar keli ekranai). Jei aptinki papildomą riziką, išplėsk patikrą.
