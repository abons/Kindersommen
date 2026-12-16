# Kindersommen

**▶ Open de app: <https://abons.github.io/Kindersommen/>**

Een PWA om sommen te oefenen, voor kinderen van een jaar of acht. Zusje van
[Kinderwoordjes](https://github.com/abons/Kinderwoordjes): zelfde opzet, maar met sommen.

Kies een soort som: **plus** en **min** (tot 20 of tot 100), **tafels**, **delen**, **welk getal?**
(7 + ? = 12), **dubbel en helft**, **tot 1000** (met hele tientallen), **verhaaltjes** of alles **door
elkaar**. Een verhaaltjessom is een kort verhaal ("In de boom zitten 53 vogels. Er
vliegen er 40 weg…") waar je zelf de som uit haalt; de kale som verschijnt zodra het antwoord goed is. Een ronde is tien sommen. Bij elke som staan drie antwoorden; fout schudt en wordt grijs,
je mag het nog eens proberen. Een som telt alleen voor de uitslag als hij in één keer goed was. Na
tien sommen zie je de uitslag met sterren, en je beste uitslag staat op de tegel.

De foute antwoorden lijken op echte vergissingen: één ernaast, een tiental ernaast, of bij tafels
een rij ernaast (7 × 8 → 49 of 63).

Gewone HTML + JavaScript, geen framework, geen build-stap, geen reclame en geen tracking. Na het
eerste bezoek werkt alles offline (service worker; verhoog `VERSION` in `sw.js` bij elke wijziging).

- `sommen.js` maakt de sommen, `app.js` is het scherm.
- `node scripts/test.mjs` loopt 220.000 sommen na: het antwoord klopt, drie verschillende keuzes,
  precies één goed.
- Proberen: `npx serve .` of een andere statische server in deze map.
