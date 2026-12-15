"use strict";
// De sommen zelf, los van het scherm, zodat `node scripts/test.mjs` ze kan nalopen.
// Een som is { tekst: "7 × 8", goed: 56, keuzes: [54, 56, 48] }: drie antwoorden, precies één goed.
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

  const SOORTEN = [
    { id: "plus20", naam: "Plus tot 20", teken: "+", kleur: "#ffd6a5", maak: plus(20) },
    { id: "min20", naam: "Min tot 20", teken: "−", kleur: "#fdffb6", maak: min(20) },
    { id: "plus100", naam: "Plus tot 100", teken: "+", kleur: "#ffadad", maak: plus(100) },
    { id: "min100", naam: "Min tot 100", teken: "−", kleur: "#caffbf", maak: min(100) },
    { id: "keer", naam: "Tafels", teken: "×", kleur: "#9bf6ff", maak: keer },
    { id: "deel", naam: "Delen", teken: ":", kleur: "#a0c4ff", maak: deel },
    { id: "mix", naam: "Door elkaar", teken: "?", kleur: "#ffc6ff", maak: () => [plus(100), min(100), keer, deel][rnd(0, 3)]() },
  ];

  // Maakt een som van deze soort met drie keuzes; `niet` is de tekst van de vorige, die komt niet meteen terug.
  function maakSom(soort, niet) {
    let s;
    for (let i = 0; i < 20; i++) { s = soort.maak(); if (s.tekst !== niet) break; }
    const kan = new Set();
    for (const d of s.naast) for (const x of [s.goed + d, s.goed - d]) if (x >= s.min && x !== s.goed) kan.add(x);
    return { tekst: s.tekst, goed: s.goed, keuzes: schud([s.goed, ...schud([...kan]).slice(0, 2)]) };
  }

  const api = { SOORTEN, maakSom, schud };
  if (typeof module !== "undefined") module.exports = api; else Object.assign(root, api);
})(typeof self !== "undefined" ? self : globalThis);
