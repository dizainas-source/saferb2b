# DS ir reuse

Komponentų, stilių, tokenų ir vaizdų pirmiausia ieškok projekte. Vietinėms pataisoms remkis esamu kodu ir naršykle. „Figma“ atitikmenis ir kilmę pagal tolesnes taisykles tikrink tik kai to reikalauja [užduoties maršrutas](00-routing.md). Naują bendrą komponentą kurk, kai jis bus naudojamas pakartotinai.

Prieš implementaciją trumpai užrašyk svarbiausių elementų atitikmenis: Figma komponentas / stilius / tokenas → kodo atitikmuo → pernaudoti, išplėsti ar sukurti, ir kodėl. Įvertink semantinę paskirtį, ne vien vienodą spalvos reikšmę. Mažam pakeitimui pakanka vieno įrašo.

Sek tikrą Figma tokeno kilmę ir projekto DS architektūrą; Foundation → Alias → komponentas taikoma, kai tokia grandinė egzistuoja. Naudok semantinius spalvų, tipografijos ir tarpo tokenus, kai jie tinka. Trūkstamą bendrą tokeną pridėk tinkamame sluoksnyje, o vienkartines reikšmes pagrįsk dizainu. Nekeisk bendro tokeno vienam ekranui neįvertinęs jo vartotojų.

Peržiūrėk pakeitimus dėl nereikalingų hardcode, dublikatų ir ranka perpieštų ikonų.
