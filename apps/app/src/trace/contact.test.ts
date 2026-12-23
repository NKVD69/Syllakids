import { describe, expect, it } from "vitest";
import { estUnTrait, SuiviContact, type Contact } from "./contact";

const doigt = (x = 0, y = 0): Contact => ({ pointerId: 1, pointerType: "touch", clientX: x, clientY: y, width: 12 });
const paume = (x = 300, y = 200): Contact => ({ pointerId: 2, pointerType: "touch", clientX: x, clientY: y, width: 80 });

describe("un seul contact écrit à la fois", () => {
  it("ignore la paume posée pendant que le doigt trace", () => {
    const s = new SuiviContact();
    expect(s.poser(doigt())).toBe(true);
    expect(s.bouger(doigt(40))).toBe(true);
    expect(s.poser(paume())).toBe(false);
    expect(s.bouger(paume(310))).toBe(false);
    expect(s.lever(paume())).toBe(false);
    expect(s.bouger(doigt(60))).toBe(true);
    expect(s.lever(doigt())).toBe(true);
  });

  it("laisse écrire le doigt quand la paume s'est posée la première", () => {
    const s = new SuiviContact();
    expect(s.poser(paume())).toBe(true);
    expect(s.poser(doigt())).toBe(true);
    expect(s.bouger(paume(301))).toBe(false);
    expect(s.bouger(doigt(30))).toBe(true);
  });

  it("ne cède pas la main à une paume quand le doigt n'a pas encore bougé", () => {
    const s = new SuiviContact();
    s.poser(doigt());
    expect(s.poser(paume())).toBe(false);
    expect(s.bouger(doigt(30))).toBe(true);
  });

  it("n'écoute plus les doigts dès qu'un stylet a servi", () => {
    const s = new SuiviContact();
    s.poser({ pointerId: 9, pointerType: "pen", clientX: 0, clientY: 0 });
    s.lever({ pointerId: 9 });
    expect(s.poser(doigt())).toBe(false);
  });

  it("rend les boutons inactifs pendant l'écriture et juste après", () => {
    let t = 1000;
    const s = new SuiviContact(() => t);
    expect(s.ecriture()).toBe(false);
    s.poser(doigt());
    expect(s.ecriture()).toBe(true);
    s.lever(doigt());
    t += 100;
    expect(s.ecriture()).toBe(true);
    t += 300;
    expect(s.ecriture()).toBe(false);
  });

  it("un appui sans déplacement n'est pas un trait", () => {
    expect(estUnTrait([[10, 10]])).toBe(false);
    expect(estUnTrait([[10, 10], [11, 11]])).toBe(false);
    expect(estUnTrait([[10, 10], [10, 40]])).toBe(true);
  });
});
