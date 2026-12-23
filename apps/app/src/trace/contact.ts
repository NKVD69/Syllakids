/**
 * Un seul doigt (ou stylet) écrit à la fois, même quand la paume se pose sur l'écran.
 * Partagé par toutes les cases d'écriture affichées : la paume peut toucher la case voisine.
 */
import type { Trait } from "./evaluer";

export interface Contact {
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
  /** Largeur du contact en pixels, quand l'écran la mesure. */
  width?: number;
}

/** En dessous de ce déplacement (pixels), un contact est encore considéré comme posé. */
const IMMOBILE = 10;
/** Les boutons restent inactifs ce temps après le dernier lever de doigt (millisecondes). */
const DELAI_BOUTONS = 300;
/** Longueur minimale d'un trait, dans le repère du modèle (lettre de 100 de haut). */
const TRAIT_MIN = 4;

export class SuiviContact {
  private actif: { id: number; x: number; y: number; largeur: number; aBouge: boolean } | null = null;
  private stylet = false;
  private dernierLever = -Infinity;

  constructor(private readonly maintenant: () => number = () => performance.now()) {}

  /**
   * Un contact se pose : vrai s'il devient celui qui écrit.
   * Un contact qui écrit déjà garde la main ; un contact posé sans bouger, et au moins aussi large
   * que le nouveau (la paume), la cède au doigt qui arrive.
   */
  poser(c: Contact): boolean {
    if (c.pointerType === "pen") this.stylet = true;
    else if (this.stylet && c.pointerType === "touch") return false; // rejet de la paume avec un stylet
    const largeur = c.width ?? 1;
    if (this.actif && this.actif.id !== c.pointerId && c.pointerType !== "pen" && (this.actif.aBouge || largeur > this.actif.largeur)) return false;
    this.actif = { id: c.pointerId, x: c.clientX, y: c.clientY, largeur, aBouge: false };
    return true;
  }

  /** Vrai si ce déplacement vient du contact qui écrit. */
  bouger(c: Contact): boolean {
    if (this.actif?.id !== c.pointerId) return false;
    if (Math.hypot(c.clientX - this.actif.x, c.clientY - this.actif.y) > IMMOBILE) this.actif.aBouge = true;
    return true;
  }

  /** Vrai si le contact levé (ou interrompu par le système) est celui qui écrivait. */
  lever(c: Pick<Contact, "pointerId">): boolean {
    if (this.actif?.id !== c.pointerId) return false;
    this.actif = null;
    this.dernierLever = this.maintenant();
    return true;
  }

  /** L'enfant écrit, ou vient de lever le doigt : un bouton touché l'est sans doute par la main. */
  ecriture(): boolean {
    return this.actif !== null || this.maintenant() - this.dernierLever < DELAI_BOUTONS;
  }

  /** La zone d'écriture disparaît : plus aucun contact à suivre. */
  oublier() {
    this.actif = null;
    this.dernierLever = -Infinity;
  }
}

export const contact = new SuiviContact();

/** Un simple appui (paume, doigt qui se pose) n'est pas un trait. */
export function estUnTrait(t: Trait): boolean {
  let l = 0;
  for (let i = 1; i < t.length; i++) l += Math.hypot(t[i]![0] - t[i - 1]![0], t[i]![1] - t[i - 1]![1]);
  return l >= TRAIT_MIN;
}
