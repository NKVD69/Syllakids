/** Taille et mise en page de l'écran, et maintien de l'écran allumé pendant une séance. */
import { useEffect, useState } from "react";

/** Tablette tenue à l'horizontale. Même condition que dans styles.css ; un téléphone couché est moins haut. */
export const PAYSAGE = "(orientation: landscape) and (min-width: 900px) and (min-height: 480px)";
/** Largeur de la marge du cahier, qui porte la navigation (--gouttiere dans styles.css). */
export const gouttiere = (largeur: number) => Math.min(96, Math.max(80, largeur * 0.075));

export interface Ecran { largeur: number; hauteur: number; paysage: boolean }

const lire = (): Ecran => ({ largeur: window.innerWidth, hauteur: window.innerHeight, paysage: window.matchMedia(PAYSAGE).matches });

/** Suit la taille de l'écran, y compris quand la tablette tourne. */
export function useEcran(): Ecran {
  const [ecran, setEcran] = useState(lire);
  useEffect(() => {
    const f = () => setEcran(lire());
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return ecran;
}

/** Largeur d'une case de dictée : la plus grande qui laisse toutes les lettres et les boutons à l'écran. */
export function largeurCase({ largeur, hauteur, paysage }: Ecran, lettres: number): number {
  if (!paysage) return Math.round(Math.min(140, (Math.min(largeur, 1000) - 150) / lettres - 14));
  const enLargeur = (largeur - gouttiere(largeur) - 28) / lettres - 16;
  const enHauteur = (hauteur - 180) / 1.3;
  return Math.round(Math.min(220, enLargeur, enHauteur));
}

/** Sans toucher l'écran pendant ce temps, l'enfant est sans doute parti : la tablette peut se mettre en veille. */
const INACTIVITE = 5 * 60_000;

/** Garde l'écran allumé tant que `actif` est vrai et que l'enfant est là. Sans effet si le navigateur ne sait pas le faire. */
export function useEcranAllume(actif: boolean) {
  useEffect(() => {
    if (!actif || !("wakeLock" in navigator)) return;
    let verrou: WakeLockSentinel | null = null;
    let demande = false;
    let arrete = false;
    let minuterie: number | undefined;
    const relacher = () => {
      void verrou?.release().catch(() => {});
      verrou = null;
    };
    const demander = async () => {
      if (demande || arrete || (verrou && !verrou.released) || document.visibilityState !== "visible") return;
      demande = true;
      try {
        verrou = await navigator.wakeLock.request("screen");
        if (arrete) relacher();
      } catch {
        // refusé (batterie faible) : la tablette garde sa veille normale
      }
      demande = false;
    };
    const present = () => {
      window.clearTimeout(minuterie);
      minuterie = window.setTimeout(relacher, INACTIVITE);
      void demander();
    };
    present();
    // le navigateur libère le verrou quand l'application passe en arrière-plan
    document.addEventListener("visibilitychange", present);
    window.addEventListener("pointerdown", present);
    return () => {
      arrete = true;
      window.clearTimeout(minuterie);
      document.removeEventListener("visibilitychange", present);
      window.removeEventListener("pointerdown", present);
      relacher();
    };
  }, [actif]);
}

/** Répartition des enfants sur la tablette de la classe, à l'horizontale : trois rangées au plus jusqu'à 30 élèves. */
export function grilleClasse(n: number): { colonnes: number; lignes: number } {
  const colonnes = Math.min(10, Math.max(Math.min(n, 5), Math.ceil(n / 3)));
  return { colonnes, lignes: Math.max(1, Math.ceil(n / colonnes)) };
}
