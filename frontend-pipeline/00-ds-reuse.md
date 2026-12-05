# DS ir reuse

Prieš kurdamas UI ieškok atitinkamo komponento, stiliaus, tokeno ir tikslaus asseto Figma bei kode. Užfiksuok artimiausią atitikmenį, ką galima pernaudoti ir kokie variantai reikalingi. Naują bendrą komponentą kurk, kai tai pagrįstai pakartotinai naudojamas UI; vienkartinę detalę laikyk jos savininko ribose.

Prieš implementaciją trumpai užrašyk svarbiausių elementų atitikmenis: Figma komponentas / stilius / tokenas → kodo atitikmuo → pernaudoti, išplėsti ar sukurti, ir kodėl. Įvertink semantinę paskirtį, ne vien vienodą spalvos reikšmę. Mažam pakeitimui pakanka vieno įrašo.

Sek tikrą Figma tokeno kilmę ir projekto DS architektūrą; Foundation → Alias → komponentas taikoma, kai tokia grandinė egzistuoja. Naudok semantinius spalvų, tipografijos ir tarpo tokenus, kai jie tinka. Trūkstamą bendrą tokeną pridėk tinkamame sluoksnyje, o vienkartines reikšmes pagrįsk dizainu. Nekeisk bendro tokeno vienam ekranui neįvertinęs jo vartotojų.

Peržiūrėk pakeitimus dėl nereikalingų hardcode, dublikatų ir ranka perpieštų ikonų.
