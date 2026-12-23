import { useLayoutEffect, useRef, type RefObject } from "react";
import { analyserMot, grouperParSyllabe, type Segment } from "@syllakids/decodabilite";

export type Aides = "complet" | "arcs" | "nu";

interface Props {
  texte: string;
  segments?: Segment[];
  syllabes?: string[];
  taille?: string;
  aides?: Aides;
  pluriel?: boolean;
  className?: string;
  /** Réglure Seyès sous le mot (faux : le conteneur la dessine déjà, ou l'espace manque). */
  regle?: boolean;
  /** Mot affiché seul dans l'activité : agrandi à l'horizontale, et réduit au besoin pour tenir en largeur. */
  seul?: boolean;
}

/** Réduit le mot (--ajuste) quand il dépasse son conteneur : mode Dys, grands textes, mots longs. */
function useTenirEnLargeur(ref: RefObject<HTMLSpanElement | null>, actif: boolean) {
  useLayoutEffect(() => {
    const mot = ref.current;
    const conteneur = mot?.parentElement;
    if (!actif || !mot || !conteneur) return;
    const ajuster = () => {
      const s = getComputedStyle(conteneur);
      const place = conteneur.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      // tout est en em : la largeur est proportionnelle à la taille, donc un seul calcul suffit
      const naturelle = mot.scrollWidth / Number(mot.style.getPropertyValue("--ajuste") || 1);
      const ajuste = naturelle > place && place > 0 ? Math.floor((place / naturelle) * 1000) / 1000 : 1;
      mot.style.setProperty("--ajuste", String(ajuste));
    };
    ajuster();
    // la taille change aussi quand la police arrive ou que la tablette tourne
    const o = new ResizeObserver(ajuster);
    o.observe(mot);
    o.observe(conteneur);
    return () => o.disconnect();
  });
}

/** Affiche un mot avec ses repères de lecture : arcs sous les syllabes, couleurs alternées, lettres muettes en gris. */
export function Mot({ texte, segments, syllabes, taille = "12vmin", aides = "complet", pluriel = true, className = "", regle = true, seul = false }: Props) {
  const mot = useRef<HTMLSpanElement>(null);
  useTenirEnLargeur(mot, seul);
  let seg = segments;
  let syl = syllabes;
  if (!seg || !syl) {
    const a = analyserMot(texte, { pluriel });
    if (a.ok) {
      seg = a.segments;
      syl = a.syllabes;
    } else {
      seg = [...texte].map((g) => ({ g, p: "" }));
      syl = [texte];
    }
  }
  const groupes = grouperParSyllabe(seg, syl);
  return (
    <span ref={mot} className={`mot lettres ${regle ? "regle" : ""} ${aides === "nu" ? "nu" : ""} ${className}`} style={{ fontSize: taille === "1em" ? taille : `calc(${taille} * var(--echelle-texte, 1)${seul ? " * var(--agrandi, 1) * var(--ajuste, 1)" : ""})` }} aria-label={texte}>
      {groupes.map((g, i) => (
        <span key={i} className={`syllabe ${aides !== "nu" ? "arc" : ""} ${aides === "complet" ? `c${i % 2}` : ""}`}>
          {g.map((s, j) => (
            <span key={j} className={s.muet ? "muette" : undefined}>{s.g}</span>
          ))}
        </span>
      ))}
    </span>
  );
}
