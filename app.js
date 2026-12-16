"use strict";
const $ = (id) => document.getElementById(id);
const home = $("home"), spel = $("spel"), klaar = $("klaar"), som = $("som"), keuzes = $("keuzes"), bolletjes = $("bolletjes");
const AANTAL = 10; // sommen per ronde

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
// Knoppen reageren bij het loslaten van de vinger, hoe lang ook ingedrukt (na ±0,5 s maakt de browser er "lang
// indrukken" van en komt er geen click meer), mits er niet gescrold is. De click die daarna nog komt negeren we;
// die is er alleen nog voor het toetsenbord. Zelfde aanpak als Kinderwoordjes.
let pointerTik = 0;
const vingerTik = () => { pointerTik = Date.now(); };
const isGhost = () => Date.now() - pointerTik < 700;
let laatsteScroll = 0;
document.addEventListener("scroll", () => { laatsteScroll = Date.now(); }, { capture: true, passive: true });
function opTik(el, fn) {
  let begin = null;
  el.addEventListener("pointerdown", (e) => { begin = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now() } : null; });
  el.addEventListener("pointercancel", () => { begin = null; });
  el.addEventListener("pointerup", (e) => {
    if (!begin || e.pointerId !== begin.id) return;
    const ver = Math.hypot(e.clientX - begin.x, e.clientY - begin.y) > 20;
    const gescrold = laatsteScroll > begin.t - 150;
    begin = null;
    if (ver || gescrold) return;
    vingerTik();
    fn(e);
    vingerTik(); // fn kan blokkeren (alert); de click die daarna komt hoort nog bij deze tik
  });
  el.addEventListener("click", (e) => { if (!isGhost()) fn(e); });
}

// ---- een ronde: tien sommen, elk met drie antwoorden ----
// Fout schudt en grijst dat antwoord uit, je mag het nog eens proberen. Een som telt alleen mee voor de
// uitslag als hij in één keer goed was (groen bolletje); goed na een fout geeft een oranje bolletje.
let soort = null, nr = 0, score = 0, huidig = null, fouten = 0, opgelost = false, rondeNr = 0, terugBezig = false;
const opScherm = () => !home.classList.contains("on");
const toon = (scherm) => { for (const s of [home, spel, klaar]) s.classList.toggle("on", s === scherm); };

function start(s) {
  if (opScherm()) return; // twee vingers op twee tegels: maar één keer pushState
  soort = s;
  bewaak();
  history.pushState({ spel: true }, "");
  begin();
}
function begin() {
  nr = 0; score = 0; huidig = null;
  bolletjes.innerHTML = "<i></i>".repeat(AANTAL);
  toon(spel);
  nieuweSom();
}
function nieuweSom() {
  rondeNr++; opgelost = false; fouten = 0;
  huidig = maakSom(soort, huidig?.tekst);
  // een verhaaltjessom toont eerst alleen het verhaal; de kale som komt pas als het antwoord goed is
  som.className = huidig.verhaal ? "verhaal" : "";
  som.style.setProperty("--n", Math.max(9, huidig.toon.length - 1 + String(huidig.goed).length)); // lange som, kleinere letters: hij moet op één regel passen
  if (huidig.verhaal) som.textContent = huidig.verhaal; else som.innerHTML = huidig.toon.replace("?", "<b>?</b>");
  keuzes.innerHTML = huidig.keuzes.map((k) => `<button class="keuze${k > 999 ? " lang" : ""}">${k}</button>`).join("");
  [...keuzes.children].forEach((b, i) => opTik(b, () => kies(i)));
  bolletjes.children[nr].classList.add("nu");
  for (const el of [som, keuzes]) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
}
function kies(i) {
  const b = keuzes.children[i];
  if (!b || opgelost || b.classList.contains("fout")) return;
  if (huidig.keuzes[i] !== huidig.goed) { fouten++; b.classList.add("fout"); return; }
  opgelost = true;
  b.classList.add("goed");
  som.className = "klaar";
  som.innerHTML = huidig.toon.replace("?", `<b>${huidig.goed}</b>`);
  const bol = bolletjes.children[nr];
  bol.classList.remove("nu"); bol.classList.add(fouten ? "half" : "goed");
  if (!fouten) score++;
  nr++;
  const ronde = rondeNr;
  const verder = () => { if (ronde === rondeNr && spel.classList.contains("on")) nr < AANTAL ? nieuweSom() : uitslag(); };
  // tabblad weg of telefoon op slot: de volgende som pas als je terugkomt
  setTimeout(() => document.hidden ? document.addEventListener("visibilitychange", verder, { once: true }) : verder(),
    huidig.verhaal ? 2200 : 1100); // bij een verhaaltje even tijd om de som erachter te lezen
}
function uitslag() {
  const beste = Math.max(score, Number(store.get("beste." + soort.id)) || 0);
  store.set("beste." + soort.id, beste);
  tekenBeste();
  $("sterren").textContent = "⭐".repeat(score === AANTAL ? 3 : score >= 8 ? 2 : score >= 5 ? 1 : 0);
  $("uitslag").textContent = `${score} van de ${AANTAL} goed`;
  $("lof").textContent = score === AANTAL ? "Alles in één keer goed, super!" : score >= 8 ? "Knap gedaan!" : score >= 5 ? "Goed bezig!" : "Goed geoefend, probeer het nog eens!";
  toon(klaar);
  for (const id of ["sterren", "uitslag"]) { $(id).classList.remove("pop"); void $(id).offsetWidth; $(id).classList.add("pop"); }
}
opTik($("nogEens"), () => { if (klaar.classList.contains("on")) begin(); });

function naarHome() {
  terugBezig = false;
  rondeNr++; // een wachtende volgende som vervalt
  toon(home);
}
function terug() {
  if (!opScherm() || terugBezig) return; // history.back() is async: dubbeltik zou de app verlaten
  terugBezig = true;
  history.back();
}
opTik($("terug"), terug);
opTik($("klaarTerug"), terug);
// Ook de terugknop van Android brengt je naar het begin. Na een herlaadbeurt midden in een ronde staat de oude
// state er nog; die wissen we, anders doet de volgende terug-druk zichtbaar niets.
if (history.state?.spel) history.replaceState(null, "");
window.addEventListener("popstate", (e) => { if (!e.state?.spel) naarHome(); });
// In de geïnstalleerde app sluit terug op het beginscherm de app. Daarom ligt daar een extra "bewaker"-stap in de
// geschiedenis: terug haalt die weg en je blijft in de app; pas twee keer terug zonder tik ertussen sluit de app.
const alsApp = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
const bewaak = () => { if (alsApp && history.state === null) history.pushState({ bewaker: true }, ""); };
document.addEventListener("pointerdown", bewaak, true);
document.addEventListener("keydown", bewaak, true);
document.addEventListener("keydown", (e) => {
  if (!opScherm() || e.repeat) return;
  if (e.key === "Escape" || e.key === "Backspace") { e.preventDefault(); terug(); }
  else if (spel.classList.contains("on") && ["1", "2", "3"].includes(e.key)) kies(Number(e.key) - 1);
});
document.addEventListener("touchstart", () => {}, { passive: true }); // laat :active werken op iOS
document.addEventListener("contextmenu", (e) => e.preventDefault());

// ---- beginscherm: één tegel per soort som, met je beste uitslag eronder ----
const soorten = $("soorten");
for (const s of SOORTEN) {
  const b = document.createElement("button");
  b.className = "soort";
  b.style.background = s.kleur;
  b.innerHTML = `<span class="teken">${s.teken}</span><span>${s.naam}</span><span class="beste" data-id="${s.id}"></span>`;
  opTik(b, () => start(s));
  soorten.append(b);
}
function tekenBeste() {
  for (const el of soorten.querySelectorAll(".beste")) {
    const n = Number(store.get("beste." + el.dataset.id)) || 0;
    el.textContent = n ? `⭐ ${n} van de ${AANTAL}` : "";
  }
}
tekenBeste();

// Installeren als app: Chrome/Edge geven een eigen prompt (beforeinstallprompt), iOS niet, daar leggen we het uit.
const installeer = $("installeer");
const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installPrompt = null;
if (!alsApp && iOS) installeer.hidden = false;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; installeer.hidden = false; });
window.addEventListener("appinstalled", () => { installeer.hidden = true; installPrompt = null; });
const inApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|GSA\/|Snapchat|LinkedInApp/.test(navigator.userAgent);
opTik(installeer, async () => {
  if (installPrompt) {
    const p = installPrompt; // prompt() mag maar één keer per event
    installPrompt = null;
    installeer.hidden = true;
    p.prompt().catch(() => { installPrompt = p; installeer.hidden = false; });
    await p.userChoice.catch(() => {});
  } else if (iOS) {
    alert(inApp
      ? "Open deze pagina eerst in Safari. Tik daar op Delen (vierkantje met pijltje) en kies \"Zet op beginscherm\"."
      : "Zet Sommen op je beginscherm: tik op Delen (vierkantje met pijltje, soms onder •••) en kies \"Zet op beginscherm\".");
  }
});

if ("serviceWorker" in navigator) {
  // Een nieuwe versie neemt de pagina over (skipWaiting + claim): laad dan opnieuw. Niet bij de allereerste installatie.
  const had = !!navigator.serviceWorker.controller;
  let herladen = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (had && !herladen) { herladen = true; location.reload(); }
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
