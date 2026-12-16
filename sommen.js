"use strict";
// De sommen zelf, los van het scherm, zodat `node scripts/test.mjs` ze kan nalopen.
// Een som is { tekst: "7 × 8", goed: 56, keuzes: [54, 56, 48] }: drie antwoorden, precies één goed.
// Een verhaaltjessom heeft daarbij verhaal: "Er staan 7 dozen…".
(function (root) {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const schud = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Plus en min trekken dezelfde drie getallen (a + b = c); min draait ze om. Tot 20: c 5..20, beide delen
  // minstens 2. Tot 100: c 21..100, het ene deel minstens 11, het andere minstens 2.
  function drietal(max) {
    const groot = max > 20, c = rnd(groot ? 21 : 5, max), a = rnd(groot ? 11 : 2, c - 2), b = c - a;
    return Math.random() < 0.5 ? [a, b, c] : [b, a, c];
  }
  // Afleiders die op een echte vergissing lijken: één ernaast, een tiental ernaast, of bij tafels een rij
  // ernaast (7 × 8 → 49 of 63). Bij sommen tot 20 geen tiental: dat valt te veel op.
  const plus = (max) => () => { const [a, b, c] = drietal(max); return { tekst: `${a} + ${b}`, goed: c, naast: max > 20 ? [1, 2, 10] : [1, 2, 3], min: 0 }; };
  const min = (max) => () => { const [a, b, c] = drietal(max); return { tekst: `${c} − ${a}`, goed: b, naast: max > 20 ? [1, 2, 10] : [1, 2, 3], min: 0 }; };
  const keer = () => {
    const a = rnd(2, 10), b = rnd(1, 10), [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
    return { tekst: `${x} × ${y}`, goed: a * b, naast: [a, b, 1, 2, 10], min: 1 };
  };
  const deel = () => { const a = rnd(2, 10), b = rnd(1, 10); return { tekst: `${a * b} : ${a}`, goed: b, naast: [1, 2, 3], min: 1 }; };

  // Welk getal ontbreekt: 7 + ? = 12, 30 − ? = 18 of 4 × ? = 28. `toon` is wat er op het scherm staat, met een
  // vraagteken op de plek van het antwoord; zonder toon is dat "tekst = ?".
  const ontbreekt = () => {
    const soort = rnd(0, 2);
    if (soort === 2) { const a = rnd(2, 10), b = rnd(1, 10), t = `${a} × ? = ${a * b}`; return { tekst: t, toon: t, goed: b, naast: [1, 2, 3], min: 1 }; }
    const [a, b, c] = drietal(100), t = soort ? `${c} − ? = ${a}` : `${a} + ? = ${c}`;
    return { tekst: t, toon: t, goed: b, naast: [1, 2, 10], min: 0 };
  };
  const dubbel = () => {
    const n = rnd(2, 50), d = Math.random() < 0.5, t = d ? `dubbel van ${n}` : `helft van ${2 * n}`;
    return { tekst: t, goed: d ? 2 * n : n, naast: [1, 2, 10], min: 1 };
  };
  // Tot 1000 met hele tientallen: 340 + 250, 720 − 180. Afleiders een tiental of een honderdtal ernaast.
  const groot = () => {
    const c = rnd(21, 100), a = rnd(2, c - 2), b = c - a, plus = Math.random() < 0.5;
    return { tekst: plus ? `${a * 10} + ${b * 10}` : `${c * 10} − ${a * 10}`, goed: (plus ? c : b) * 10, naast: [10, 20, 100], min: 0 };
  };

  // Verhaaltjessommen: een kort verhaal waar het kind zelf de som uit haalt. Elk verhaal geeft ook de kale som
  // terug (tekst), die verschijnt zodra het antwoord goed is. Getallen bij dingen zijn altijd minstens 2, dan
  // klopt het meervoud. n = naam, z = ze/hij.
  const NAMEN = [["Sara", "ze"], ["Noor", "ze"], ["Emma", "ze"], ["Mila", "ze"], ["Lotte", "ze"], ["Finn", "hij"], ["Daan", "hij"], ["Sem", "hij"]];
  const VERHALEN = {
    plus: [
      (n, z, a, b) => `${n} heeft ${a} knikkers. ${n} krijgt er ${b} bij. Hoeveel knikkers heeft ${z} nu?`,
      (n, z, a, b) => `In de bus zitten ${a} mensen. Bij de halte stappen er ${b} in. Hoeveel mensen zitten er nu in de bus?`,
      (n, z, a, b) => `${n} leest op maandag ${a} bladzijden en op dinsdag ${b} bladzijden. Hoeveel bladzijden zijn dat samen?`,
      (n, z, a, b) => `Een spel kost ${a} euro en een boek kost ${b} euro. Hoeveel euro kosten ze samen?`,
      (n, z, a, b) => `Op het plein spelen ${a} kinderen. Er komen ${b} kinderen bij. Hoeveel kinderen spelen er nu?`,
      (n, z, a, b) => `${n} heeft ${a} euro in de spaarpot en krijgt ${b} euro van oma. Hoeveel euro heeft ${z} nu?`,
      (n, z, a, b) => `In de wei staan ${a} koeien en ${b} schapen. Hoeveel dieren staan er in de wei?`,
      (n, z, a, b) => `${n} fietst ${a} minuten naar school en ${b} minuten naar de sporthal. Hoeveel minuten fietst ${z} samen?`,
      (n, z, a, b) => `In de bieb staan ${a} boeken over dieren en ${b} boeken over sport. Hoeveel boeken zijn dat samen?`,
      (n, z, a, b) => `${n} plukt ${a} aardbeien en daarna nog ${b} aardbeien. Hoeveel aardbeien heeft ${z} geplukt?`,
    ],
    min: [
      (n, z, a, b, c) => `${n} heeft ${c} stickers en geeft er ${a} weg. Hoeveel stickers houdt ${z} over?`,
      (n, z, a, b, c) => `In de boom zitten ${c} vogels. Er vliegen er ${a} weg. Hoeveel vogels blijven er zitten?`,
      (n, z, a, b, c) => `${n} heeft ${c} euro en koopt een cadeau van ${a} euro. Hoeveel euro heeft ${z} nog?`,
      (n, z, a, b, c) => `Het boek heeft ${c} bladzijden. ${n} heeft er al ${a} gelezen. Hoeveel bladzijden moet ${z} nog lezen?`,
      (n, z, a, b, c) => `De bakker bakt ${c} broden en verkoopt er ${a}. Hoeveel broden zijn er nog?`,
      (n, z, a, b, c) => `In de bus zitten ${c} mensen. Bij de halte stappen er ${a} uit. Hoeveel mensen zitten er nog in de bus?`,
      (n, z, a, b, c) => `${n} heeft ${c} kralen. Voor een ketting gebruikt ${z} er ${a}. Hoeveel kralen blijven er over?`,
      (n, z, a, b, c) => `De puzzel heeft ${c} stukjes. ${n} heeft er al ${a} gelegd. Hoeveel stukjes moet ${z} nog leggen?`,
      (n, z, a, b, c) => `Er hangen ${c} ballonnen in de zaal. Er knappen er ${a}. Hoeveel ballonnen zijn er nog heel?`,
      (n, z, a, b, c) => `Opa is ${c} jaar en zijn zus is ${a} jaar jonger. Hoe oud is de zus van opa?`,
    ],
    keer: [
      (n, z, a, b) => `Er staan ${a} dozen op tafel. In elke doos zitten ${b} eieren. Hoeveel eieren zijn dat samen?`,
      (n, z, a, b) => `${n} koopt ${a} zakjes. In elk zakje zitten ${b} knikkers. Hoeveel knikkers heeft ${z} dan?`,
      (n, z, a, b) => `In de klas staan ${a} rijen met elk ${b} stoelen. Hoeveel stoelen staan er?`,
      (n, z, a, b) => `${n} spaart ${a} weken lang elke week ${b} euro. Hoeveel euro heeft ${z} dan gespaard?`,
      (n, z, a, b) => `Aan elke tak hangen ${b} appels. Hoeveel appels hangen er aan ${a} takken?`,
      (n, z, a, b) => `${n} bakt ${a} bakplaten vol koekjes. Op elke bakplaat liggen ${b} koekjes. Hoeveel koekjes bakt ${z}?`,
      (n, z, a, b) => `Een kaartje voor het zwembad kost ${b} euro. Hoeveel euro kosten ${a} kaartjes?`,
      (n, z, a, b) => `${n} loopt ${a} rondjes om het veld. Elk rondje duurt ${b} minuten. Hoeveel minuten loopt ${z}?`,
      (n, z, a, b) => `Er rijden ${a} auto's voorbij met in elke auto ${b} mensen. Hoeveel mensen zijn dat samen?`,
      (n, z, a, b) => `In een pakje zitten ${b} stiften. Hoeveel stiften zitten er in ${a} pakjes?`,
    ],
    deel: [
      (n, z, a, b, p) => `${n} verdeelt ${p} snoepjes eerlijk over ${a} kinderen. Hoeveel snoepjes krijgt elk kind?`,
      (n, z, a, b, p) => `Er zijn ${p} kinderen. Ze maken groepjes van ${a}. Hoeveel groepjes worden het?`,
      (n, z, a, b, p) => `${n} doet ${p} eieren in dozen. In elke doos passen er ${a}. Hoeveel dozen maakt ${z} vol?`,
      (n, z, a, b, p) => `${a} vrienden betalen samen ${p} euro. Ze betalen allemaal evenveel. Hoeveel euro betaalt ieder?`,
      (n, z, a, b, p) => `${n} plant ${p} bloemen in ${a} rijen, in elke rij evenveel. Hoeveel bloemen staan er in een rij?`,
      (n, z, a, b, p) => `${n} heeft ${p} koekjes en legt er ${a} op elk bordje. Hoeveel bordjes kan ${z} vullen?`,
      (n, z, a, b, p) => `Er gaan ${p} kinderen op schoolreis. In elk busje passen ${a} kinderen. Hoeveel busjes zijn er nodig?`,
      (n, z, a, b, p) => `${a} kaartjes voor de film kosten samen ${p} euro. Hoeveel euro kost één kaartje?`,
      (n, z, a, b, p) => `${n} leest ${p} bladzijden in ${a} dagen, elke dag evenveel. Hoeveel bladzijden leest ${z} per dag?`,
      (n, z, a, b, p) => `Een touw van ${p} meter wordt in ${a} gelijke stukken geknipt. Hoeveel meter is elk stuk?`,
    ],
  };
  const verhaal = () => {
    const soort = ["plus", "min", "keer", "deel"][rnd(0, 3)], [n, z] = NAMEN[rnd(0, NAMEN.length - 1)];
    const v = VERHALEN[soort][rnd(0, VERHALEN[soort].length - 1)];
    if (soort === "plus" || soort === "min") {
      const [a, b, c] = drietal(100);
      return soort === "plus" ? { tekst: `${a} + ${b}`, verhaal: v(n, z, a, b), goed: c, naast: [1, 2, 10], min: 0 }
        : { tekst: `${c} − ${a}`, verhaal: v(n, z, a, b, c), goed: b, naast: [1, 2, 10], min: 0 };
    }
    const a = rnd(2, 10), b = rnd(2, 10);
    return soort === "keer" ? { tekst: `${a} × ${b}`, verhaal: v(n, z, a, b), goed: a * b, naast: [a, b, 1, 2, 10], min: 1 }
      : { tekst: `${a * b} : ${a}`, verhaal: v(n, z, a, b, a * b), goed: b, naast: [1, 2, 3], min: 1 };
  };

  const SOORTEN = [
    { id: "plus20", naam: "Plus tot 20", teken: "+", kleur: "#ffd6a5", maak: plus(20) },
    { id: "min20", naam: "Min tot 20", teken: "−", kleur: "#fdffb6", maak: min(20) },
    { id: "plus100", naam: "Plus tot 100", teken: "+", kleur: "#ffadad", maak: plus(100) },
    { id: "min100", naam: "Min tot 100", teken: "−", kleur: "#caffbf", maak: min(100) },
    { id: "keer", naam: "Tafels", teken: "×", kleur: "#9bf6ff", maak: keer },
    { id: "deel", naam: "Delen", teken: ":", kleur: "#a0c4ff", maak: deel },
    { id: "ontbreekt", naam: "Welk getal?", teken: "?", kleur: "#ffe0b2", maak: ontbreekt },
    { id: "dubbel", naam: "Dubbel en helft", teken: "½", kleur: "#c8f7dc", maak: dubbel },
    { id: "groot", naam: "Tot 1000", teken: "±", kleur: "#ffd1dc", maak: groot },
    { id: "verhaal", naam: "Verhaaltjes", teken: "📖", kleur: "#d7c6ff", maak: verhaal },
    { id: "mix", naam: "Door elkaar", teken: "🎲", kleur: "#ffc6ff", maak: () => [plus(100), min(100), keer, deel, ontbreekt, dubbel, groot][rnd(0, 6)]() },
  ];

  // Maakt een som van deze soort met drie keuzes; `niet` is de tekst van de vorige, die komt niet meteen terug.
  function maakSom(soort, niet) {
    let s;
    for (let i = 0; i < 20; i++) { s = soort.maak(); if (s.tekst !== niet) break; }
    const kan = new Set();
    for (const d of s.naast) for (const x of [s.goed + d, s.goed - d]) if (x >= s.min && x !== s.goed) kan.add(x);
    return { tekst: s.tekst, toon: s.toon ?? `${s.tekst} = ?`, verhaal: s.verhaal, goed: s.goed, keuzes: schud([s.goed, ...schud([...kan]).slice(0, 2)]) };
  }

  const api = { SOORTEN, maakSom, schud };
  if (typeof module !== "undefined") module.exports = api; else Object.assign(root, api);
})(typeof self !== "undefined" ? self : globalThis);
