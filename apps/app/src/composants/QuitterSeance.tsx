import { useEffect, useRef } from "react";
import { jouer } from "../audio";
import { consigne } from "../contenu";
import { BoutonRond } from "./BoutonRond";
import { Fleche, Maison } from "./Icones";

/** « Tu veux partir ? » en deux grandes images : la maison pour partir, la flèche pour continuer. */
export function QuitterSeance({ onPartir, onRester }: { onPartir: () => void; onRester: () => void }) {
  const boite = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const b = boite.current;
    if (b && !b.open) b.showModal();
    // dit sans passer par dire() : l'oreille doit continuer à répéter la consigne de l'activité
    void jouer("CON-GEN-15", { texte: consigne("CON-GEN-15") });
  }, []);
  return (
    <dialog ref={boite} className="quitter" aria-label="Quitter la séance ?" onCancel={(e) => { e.preventDefault(); onRester(); }}>
      <BoutonRond nom="Partir" variante="grand" onClick={onPartir}><Maison /></BoutonRond>
      <BoutonRond nom="Continuer la séance" variante="principal grand" onClick={onRester}><Fleche /></BoutonRond>
    </dialog>
  );
}
