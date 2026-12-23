// Vérifie l'usage sur tablette à l'horizontale : débordements, place du bouton vert, paume, reprise, veille.
// Usage : npm run build && npx vite preview (dans apps/app), puis npm run parcours:tablette
// Variables : BASE_URL, CHROMIUM_PATH, CAPTURES (dossier des captures ; sans elle, aucune capture).
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:4173/";
const captures = process.env.CAPTURES;
if (captures) mkdirSync(captures, { recursive: true });
const traces = JSON.parse(readFileSync(new URL("../content/traces-capitales.json", import.meta.url), "utf8")).lettres;
const UNITES = Array.from({ length: 15 }, (_, k) => `U${String(k).padStart(2, "0")}`);
const ENFANT = "00000000-0000-4000-8000-000000000001";
const FORMATS = [[1280, 800], [960, 600], [960, 520]];

const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const echecs = [];
let controles = 0;
const verifier = (ok, quoi) => {
  controles++;
  if (!ok) echecs.push(quoi);
};

/** Ouvre l'application avec un enfant ; `code` ouvre directement une activité (par la reprise de séance). */
async function ouvrir([width, height], { unite = "U07", seance = 0, code, reglages = {}, enfants = 1, mode = "maison", route } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: "block", permissions: ["microphone"] });
  await ctx.addInitScript(([id, terminees, u, s, c, r, n, m]) => {
    window.verrous = 0;
    if (navigator.wakeLock) navigator.wakeLock.request = async () => { window.verrous++; return { released: false, release: async () => { window.verrous--; } }; };
    if (localStorage.getItem("syllakids:appareil:v1")) return;
    const profils = Array.from({ length: n }, (_, k) => ({ id: k ? `${id.slice(0, -2)}${10 + k}` : id, prenom: `Enfant ${k + 1}`, avatar: "soleil", codeImages: "0-1-2", origine: "appareil", version: 0, sale: false }));
    localStorage.setItem("syllakids:appareil:v1", JSON.stringify({ id: "test", mode: m, profils, ...(m === "classe" ? { classe: { id: "c", nom: "CP" } } : {}) }));
    localStorage.setItem(`syllakids:progression:${id}`, JSON.stringify({ terminees, seances: { [u]: s }, items: {}, reglages: { profil: "6ans", dys: false, ...r } }));
    const d = new Date();
    const jour = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (c) localStorage.setItem(`syllakids:reprise:${id}`, JSON.stringify({ unite: u, seance: s, code: c, bilan: { essais: 0, reussites: 0 }, jour }));
  }, [ENFANT, UNITES.slice(0, UNITES.indexOf(unite)), unite, seance, code, reglages, enfants, mode]);
  await ctx.route("**/images/*.webp", (r) => r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#c9d3ea"/></svg>' }));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => echecs.push(`erreur dans la page : ${e.message}`));
  await p.goto(base + (route ?? `#/unite/${unite}`));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  return p;
}
const activite = (p) => p.getAttribute(".avancement", "aria-label");
const debordement = (p) =>
  p.evaluate(() => {
    const e = document.documentElement;
    const mots = [...document.querySelectorAll("main .mot, main .phrase, main button, main canvas")].map((x) => x.getBoundingClientRect());
    return Math.max(e.scrollHeight - innerHeight, e.scrollWidth - innerWidth, ...mots.map((r) => Math.ceil(r.right) - innerWidth), ...mots.map((r) => Math.ceil(r.bottom) - innerHeight), 0);
  });
const capturer = async (p, nom) => {
  if (captures) await p.screenshot({ path: `${captures}/${nom}.png` });
};

// --- chaque activité tient à l'écran, et le bouton vert ne change pas de place --------------------
const ACTIVITES = [
  ["U00", 0, "presentation"], ["U00", 0, "L3"], ["U00", 0, "E1"],
  ...["presentation", "A1", "R2", "L1", "L3", "E1", "E2"].map((c) => ["U07", 0, c]),
  ...["A2", "A3", "R1", "L4", "L5", "L6", "L7", "C1", "E3"].map((c) => ["U07", 1, c]),
  ...["L5", "L7", "C1", "F1"].map((c) => ["U14", 0, c]),
];
const LECTURE = { normal: {}, "5ans": { profil: "5ans" }, dysGrand: { dys: true, grandTexte: true } };
async function activites(format, variante) {
  const places = new Set();
  for (const [unite, seance, code] of ACTIVITES) {
    if (variante === "5ans" && ["A3", "L6", "F1"].includes(code)) continue;
    const p = await ouvrir(format, { unite, seance, code, reglages: LECTURE[variante] });
    const nom = `${format.join("x")}-${variante}-${unite}-${code}`;
    if (code === "F1") {
      await p.click('[aria-label="Commencer la minute"]');
      await p.waitForSelector(".chrono", { timeout: 15000 });
    }
    const d = await debordement(p);
    verifier(d === 0, `${nom} : dépasse de ${d} px`);
    const vert = await p.$(".bouton-rond.principal.coin, .coin .bouton-rond.principal");
    if (vert) {
      const r = await vert.boundingBox();
      places.add(`${Math.round(r.x)},${Math.round(r.y)}`);
    }
    await capturer(p, nom);
    await p.context().close();
  }
  verifier(places.size === 1, `${format.join("x")} ${variante} : le bouton vert a ${places.size} places (${[...places].join(" ")})`);
}

// --- un mot long, en mode Dys et grands textes ------------------------------------------------------
async function motsLongs(format) {
  const p = await ouvrir(format, { unite: "U14", code: "L5", reglages: { dys: true, grandTexte: true } });
  for (let k = 0; k < 6; k++) {
    const mot = await p.getAttribute("main .mot", "aria-label");
    const d = await debordement(p);
    verifier(d === 0, `${format.join("x")} mot ${mot} : dépasse de ${d} px`);
    await p.click('[aria-label="Vérifier en écoutant"]');
    await p.click('[aria-label="Mot suivant"]:not([disabled])');
    await p.waitForTimeout(150);
  }
  await p.context().close();
}

// --- quatre syllabes au choix en grands textes : les syllabes sont tirées au hasard, d'où plusieurs essais ---
async function syllabesLarges(format) {
  for (let k = 0; k < 6; k++) {
    const p = await ouvrir(format, { unite: "U02", seance: 1, code: "L4", reglages: { dys: true, grandTexte: true } });
    const d = await debordement(p);
    verifier(d === 0, `${format.join("x")} syllabes au choix : dépassent de ${d} px`);
    await p.context().close();
  }
}

// --- la classe et les images secrètes ---------------------------------------------------------------
async function classe(format) {
  for (const enfants of [2, 12, 24, 30]) {
    const p = await ouvrir(format, { enfants, mode: "classe", route: "#/" });
    verifier((await debordement(p)) === 0, `${format.join("x")} classe de ${enfants} : dépasse de l'écran`);
    await capturer(p, `${format.join("x")}-classe-${enfants}`);
    if (enfants === 24) {
      await p.click(".choix-profils button");
      await p.waitForTimeout(200);
      verifier((await debordement(p)) === 0, `${format.join("x")} images secrètes : dépassent de l'écran`);
      await capturer(p, `${format.join("x")}-secret`);
    }
    await p.context().close();
  }
  for (const profil of ["5ans", "6ans"]) {
    const p = await ouvrir(format, { route: "#/", reglages: { profil } });
    verifier((await debordement(p)) === 0, `${format.join("x")} chemin ${profil} : dépasse de l'écran`);
    await capturer(p, `${format.join("x")}-chemin-${profil}`);
    await p.context().close();
  }
}

// --- la paume posée pendant le tracé -------------------------------------------------------------------
async function paume(avant) {
  const p = await ouvrir([1280, 800], { code: "E1" });
  const quand = avant ? "avant" : "pendant";
  await p.waitForSelector('[aria-label="J\'ai fini"]:not([disabled])', { timeout: 20000 });
  const c = await p.$("canvas.zone-trace");
  const boite = await c.boundingBox();
  const [s, x0, y0] = await Promise.all(["data-s", "data-x0", "data-y0"].map(async (a) => Number(await c.getAttribute(a))));
  const cdp = await p.context().newCDPSession(p);
  const toucher = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  const main = { x: boite.x + 700, y: boite.y + boite.height - 15, id: 2, radiusX: 40, radiusY: 40 };
  const points = traces.V.traits[0].flatMap((q, k, t) => (k ? Array.from({ length: 8 }, (_, j) => t[k - 1].map((v, d) => v + ((q[d] - v) * (j + 1)) / 8)) : [q]));
  const doigt = ([x, y]) => ({ x: boite.x + x0 + x * s, y: boite.y + y0 + y * s, id: 1, radiusX: 6, radiusY: 6 });
  if (avant) await toucher("touchStart", [main]);
  await toucher("touchStart", avant ? [main, doigt(points[0])] : [doigt(points[0])]);
  for (const [k, q] of points.slice(1).entries()) {
    if (!avant && k === 4) await toucher("touchStart", [doigt(points[k]), main]);
    await toucher("touchMove", avant || k >= 4 ? [doigt(q), { ...main, x: main.x + (k % 3) }] : [doigt(q)]);
  }
  await capturer(p, `paume-${quand}`);
  await toucher("touchEnd", []);
  await p.waitForTimeout(1300);
  verifier((await c.getAttribute("data-case")) === "1", `paume posée ${quand} le tracé : la lettre n'est pas acceptée`);
  await p.context().close();
}

// --- quitter et reprendre --------------------------------------------------------------------------------
async function quitterEtReprendre() {
  const p = await ouvrir([1280, 800], { code: "L3" });
  const avant = await activite(p);
  verifier(avant === "Activité 5 sur 7", `reprise directe : ${avant}`);
  await p.click(".tableau button[aria-current=true]"); // un geste de l'enfant, comme en vrai
  await p.goBack();
  await p.waitForSelector("dialog.quitter");
  verifier((await activite(p)) === avant, "retour Android : la séance a bougé");
  await capturer(p, "quitter");
  await p.click('[aria-label="Continuer la séance"]');
  verifier((await p.$("dialog.quitter")) === null && (await activite(p)) === avant, "continuer : la séance n'est pas reprise");
  await p.goBack();
  await p.waitForSelector("dialog.quitter");
  await p.click('[aria-label="Partir"]');
  await p.waitForSelector(".chemin");
  verifier((await p.evaluate(() => window.verrous)) === 0, "l'écran reste allumé hors d'une séance");
  await p.click(".etape.courante");
  await p.waitForSelector(".avancement");
  verifier((await activite(p)) === avant, `après un départ, la séance reprend à : ${await activite(p)}`);
  await p.waitForTimeout(200);
  verifier((await p.evaluate(() => window.verrous)) === 1, "l'écran n'est pas gardé allumé pendant la séance");
  await p.click('[aria-label="Revenir au chemin"]');
  verifier((await p.$("dialog.quitter")) !== null, "maison : aucune confirmation");
  await p.context().close();
}

async function oreilles() {
  const p = await ouvrir([1280, 800], { code: "A1" });
  const dessin = (nom) => p.$eval(`[aria-label="${nom}"]`, (e) => e.innerHTML);
  verifier((await dessin("J'entends le son")) !== (await dessin("Je n'entends pas le son")), "les deux oreilles ont le même dessin");
  await p.context().close();
}

const taches = [
  ...FORMATS.flatMap((f) => [...Object.keys(LECTURE).map((v) => () => activites(f, v)), () => motsLongs(f), () => syllabesLarges(f), () => classe(f)]),
  () => paume(false), () => paume(true), quitterEtReprendre, oreilles,
];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let t = taches.shift(); t; t = taches.shift()) await t().catch((e) => echecs.push(`interrompu : ${e.message.split("\n")[0]}`));
}));
await b.close();
console.log(echecs.length ? `${echecs.length} échec(s) sur ${controles} contrôles :\n- ${echecs.join("\n- ")}` : `${controles} contrôles réussis`);
process.exitCode = echecs.length ? 1 : 0;
