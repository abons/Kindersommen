// Loopt de sommen na: elke som klopt, heeft drie verschillende keuzes en precies één goede.
// Gebruik: node scripts/test.mjs
import { createRequire } from "node:module";
const { SOORTEN, maakSom } = createRequire(import.meta.url)("../sommen.js");

// Vult het antwoord in op het vraagteken en rekent de linkerkant na: "7 + 5 = 12", "dubbel van 14 = 28".
const klopt = (som) => {
  const [links, rechts] = som.toon.replace("?", som.goed).split(" = ");
  const m = links.match(/^(dubbel|helft) van (\d+)$/);
  return (m ? (m[1] === "dubbel" ? m[2] * 2 : m[2] / 2) : reken(links)) === Number(rechts);
};
const reken = (t) => { const [a, op, b] = t.split(" "); const x = +a, y = +b; return op === "+" ? x + y : op === "−" ? x - y : op === "×" ? x * y : x / y; };
let n = 0;
for (const s of SOORTEN) {
  let vorige = null;
  for (let i = 0; i < 20000; i++, n++) {
    const som = maakSom(s, vorige?.tekst);
    const fout = (m) => { throw new Error(`${s.id}: ${m}: ${JSON.stringify(som)}`); };
    if (!klopt(som)) fout("antwoord klopt niet");
    if ((som.toon.match(/\?/g) ?? []).length !== 1) fout("niet precies één vraagteken");
    if (som.keuzes.length !== 3 || new Set(som.keuzes).size !== 3) fout("geen drie verschillende keuzes");
    if (!som.keuzes.includes(som.goed)) fout("goede antwoord ontbreekt");
    if (som.keuzes.some((k) => !Number.isInteger(k) || k < 0)) fout("rare keuze");
    if (som.tekst === vorige?.tekst) fout("zelfde som twee keer achter elkaar");
    if (s.id.endsWith("20") && Math.max(...som.tekst.split(" ").filter((x) => /\d/.test(x)).map(Number), som.goed) > 20) fout("boven de 20");
    if (s.id.endsWith("100") && Math.max(...som.tekst.split(" ").filter((x) => /\d/.test(x)).map(Number), som.goed) > 100) fout("boven de 100");
    if ((s.id === "verhaal") !== !!som.verhaal || /undefined|NaN|\$\{/.test(som.verhaal ?? "")) fout("verhaal ontbreekt of is kapot");
    vorige = som;
  }
}
console.log(`ok, ${n} sommen nagelopen`);
