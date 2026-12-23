import type { ReactNode } from "react";
import { contact } from "../trace/contact";

interface Props {
  /** Nom lu par les lecteurs d'écran (l'enfant, lui, ne lit pas ce texte). */
  nom: string;
  onClick?: () => void;
  children: ReactNode;
  variante?: string;
  desactive?: boolean;
}

/** Un bouton touché pendant que l'enfant écrit l'est par sa main : il ne répond pas. */
export function BoutonRond({ nom, onClick, children, variante, desactive }: Props) {
  return (
    <button type="button" className={`bouton-rond ${variante ?? ""}`} aria-label={nom} title={nom} onClick={() => { if (!contact.ecriture()) onClick?.(); }} disabled={desactive}>
      {children}
    </button>
  );
}
