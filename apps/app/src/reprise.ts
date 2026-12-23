/**
 * Séance interrompue (maison, geste « retour », onglet fermé) : l'enfant la reprend à l'activité en cours.
 * Gardée sur l'appareil seulement, et pour la journée : le lendemain, la séance repart du début avec ses révisions.
 */
import type { BilanSeance } from "./revisions";

export interface Reprise {
  unite: string;
  seance: number;
  /** Code de l'activité à reprendre (L1, E1…) : la position peut changer si la révision est déjà faite. */
  code: string;
  /** Bilan au début de cette activité, pour ne pas compter deux fois ses réponses. */
  bilan: BilanSeance;
  jour: string;
}

const cle = (enfant: string) => `syllakids:reprise:${enfant}`;

export function lireReprise(enfant: string): Reprise | null {
  try {
    const r = JSON.parse(localStorage.getItem(cle(enfant)) ?? "null") as Reprise | null;
    return r && typeof r.code === "string" && r.bilan ? r : null;
  } catch {
    return null;
  }
}

export function garderReprise(enfant: string, r: Reprise) {
  try {
    localStorage.setItem(cle(enfant), JSON.stringify(r));
  } catch {
    // stockage plein ou refusé : la séance repartira du début
  }
}

export function oublierReprise(enfant: string) {
  try {
    localStorage.removeItem(cle(enfant));
  } catch {
    // rien à oublier
  }
}

/** Position de l'activité à reprendre dans le déroulé (0 : du début). */
export function positionReprise(r: Reprise | null, unite: string, seance: number, jour: string, codes: string[]): number {
  if (!r || r.unite !== unite || r.seance !== seance || r.jour !== jour) return 0;
  return Math.max(0, codes.indexOf(r.code));
}
