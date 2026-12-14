# Responsive

Vietinėms pataisoms remkis nurodytais lango matmenimis ir projekto CSS breakpointais. „Figma“ variantus ir jų pločius tikrink tik kai to reikalauja [užduoties maršrutas](00-routing.md). Patikrink ir tarpinius bei siaurus viewportus pagal komponento riziką. Išsaugok bendrą turinio kraštą, jei projektas jį turi.

Struktūros pokyčiams naudok tinkamas layout taisykles ir breakpointus; sklandžiam dydžio kitimui taikyk esamus tokenus, fluid ar clamp, kai tai pagrįsta dizainu. Jei tarpinis dizainas nepateiktas, sukurk paprastą prieinamą prisitaikymą pagal esamą sistemą ir pažymėk prielaidą; esminiams neaiškiems vizualiniams sprendimams paprašyk dizaino patikslinimo. Netvirtink, kad tarpinis plotis yra Figma patvirtintas.

Prieš kurdamas ar keisdamas puslapį, visada patikrink bendrą turinio kraštą, sekcijų paddingus ir tarpelius visuose pateiktuose Figma pločiuose bei bent viename tarpiniame pločio taške. Jei tie patys tarpai turi tolygiai keistis, naudok bendrus DS arba projekto `clamp()` tokenus; nesukurk atskirų atsitiktinių reikšmių kiekvienam puslapiui. Išlaikyk Figma atskaitos reikšmes ir maksimalų turinio plotį, o struktūros pasikeitimus spręsk breakpointais. Naršyklėje pamatuok realias paraštes, paddingus, išsiplėtimą ir patikrink, kad prie breakpointų neatsirastų šuolių; tarpinius dydžius įvardyk kaip implementacijos prielaidą.
