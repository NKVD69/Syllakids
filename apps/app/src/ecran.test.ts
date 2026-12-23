import { describe, expect, it } from "vitest";
import { gouttiere, grilleClasse, largeurCase } from "./ecran";

describe("mise en page à l'horizontale", () => {
  it("range une classe sur trois rangées au plus jusqu'à 30 élèves", () => {
    for (let n = 1; n <= 30; n++) {
      const { colonnes, lignes } = grilleClasse(n);
      expect(lignes, `${n} élèves`).toBeLessThanOrEqual(3);
      expect(colonnes * lignes).toBeGreaterThanOrEqual(n);
    }
    expect(grilleClasse(24)).toEqual({ colonnes: 8, lignes: 3 });
  });

  it("fait tenir les cases de la dictée, en largeur et en hauteur", () => {
    for (const [largeur, hauteur] of [[1280, 800], [960, 600], [960, 520]] as const)
      for (let n = 1; n <= 5; n++) {
        const l = largeurCase({ largeur, hauteur, paysage: true }, n);
        expect(n * l + (n - 1) * 14).toBeLessThanOrEqual(largeur - gouttiere(largeur) - 28);
        expect(l * 1.3).toBeLessThanOrEqual(hauteur - 166);
        expect(l).toBeGreaterThanOrEqual(140);
      }
  });

  it("ne change pas la dictée à la verticale", () => {
    expect(largeurCase({ largeur: 800, hauteur: 1280, paysage: false }, 3)).toBe(140);
  });
});
