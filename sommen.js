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
    ],
    min: [
      (n, z, a, b, c) => `${n} heeft ${c} stickers en geeft er ${a} weg. Hoeveel stickers houdt ${z} over?`,
      (n, z, a, b, c) => `In de boom zitten ${c} vogels. Er vliegen er ${a} weg. Hoeveel vogels blijven er zitten?`,
      (n, z, a, b, c) => `${n} heeft ${c} euro en koopt een cadeau van ${a} euro. Hoeveel euro heeft ${z} nog?`,
      (n, z, a, b, c) => `Het boek heeft ${c} bladzijden. ${n} heeft er al ${a} gelezen. Hoeveel bladzijden moet ${z} nog lezen?`,
      (n, z, a, b, c) => `De bakker bakt ${c} broden en verkoopt er ${a}. Hoeveel broden zijn er nog?`,
    ],
    keer: [
      (n, z, a, b) => `Er staan ${a} dozen op tafel. In elke doos zitten ${b} eieren. Hoeveel eieren zijn dat samen?`,
      (n, z, a, b) => `${n} koopt ${a} zakjes. In elk zakje zitten ${b} knikkers. Hoeveel knikkers heeft ${z} dan?`,
      (n, z, a, b) => `In de klas staan ${a} rijen met elk ${b} stoelen. Hoeveel stoelen staan er?`,
      (n, z, a, b) => `${n} spaart ${a} weken lang elke week ${b} euro. Hoeveel euro heeft ${z} dan gespaard?`,
      (n, z, a, b) => `Aan elke tak hangen ${b} appels. Hoeveel appels hangen er aan ${a} takken?`,
    ],
    deel: [
      (n, z, a, b, p) => `${n} verdeelt ${p} snoepjes eerlijk over ${a} kinderen. Hoeveel snoepjes krijgt elk kind?`,
      (n, z, a, b, p) => `Er zijn ${p} kinderen. Ze maken groepjes van ${a}. Hoeveel groepjes worden het?`,
      (n, z, a, b, p) => `${n} doet ${p} eieren in dozen. In elke doos passen er ${a}. Hoeveel dozen maakt ${z} vol?`,
      (n, z, a, b, p) => `${a} vrienden betalen samen ${p} euro. Ze betalen allemaal evenveel. Hoeveel euro betaalt ieder?`,
      (n, z, a, b, p) => `${n} plant ${p} bloemen in ${a} rijen, in elke rij evenveel. Hoeveel bloemen staan er in een rij?`,
    ],
  };
  const verhaal = () => {
    const soort = ["plus", "min", "keer", "deel"][rnd(0, 3)], [n, z] = NAMEN[rnd(0, NAMEN.length - 1)];
    const v = VERHALEN[soort][rnd(0, 4)];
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
    { id: "verhaal", naam: "Verhaaltjes", teken: "📖", kleur: "#d7c6ff", maak: verhaal },
    { id: "mix", naam: "Door elkaar", teken: "?", kleur: "#ffc6ff", maak: () => [plus(100), min(100), keer, deel][rnd(0, 3)]() },
  ];

  // Maakt een som van deze soort met drie keuzes; `niet` is de tekst van de vorige, die komt niet meteen terug.
  function maakSom(soort, niet) {
    let s;
    for (let i = 0; i < 20; i++) { s = soort.maak(); if (s.tekst !== niet) break; }
    const kan = new Set();
    for (const d of s.naast) for (const x of [s.goed + d, s.goed - d]) if (x >= s.min && x !== s.goed) kan.add(x);
    return { tekst: s.tekst, verhaal: s.verhaal, goed: s.goed, keuzes: schud([s.goed, ...schud([...kan]).slice(0, 2)]) };
  }

  const api = { SOORTEN, maakSom, schud };
  if (typeof module !== "undefined") module.exports = api; else Object.assign(root, api);
})(typeof self !== "undefined" ? self : globalThis);
