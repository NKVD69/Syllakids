import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { naviguer } from "../App";
import { BoutonRond } from "../composants/BoutonRond";
import { Etoile, Fleche, Maison, Oreille } from "../composants/Icones";
import { QuitterSeance } from "../composants/QuitterSeance";
import { useEcranAllume } from "../ecran";
import { garderReprise, lireReprise, oublierReprise, positionReprise } from "../reprise";
import { UNITES, unite } from "../contenu";
import { estMaitrisee, itemsDus, jour } from "../revisions";
import { deroule, nombreSeances } from "../seances";
import { useSyllakids } from "../contexte";

export function EcranUnite({ id }: { id: string }) {
  const f = unite(id);
  const { profil: enfant, progression, modifier, dire, redire, debutSeance, bilanSeance, compterTemps, synchroniserMaintenant } = useSyllakids();
  const profil = progression.reglages.profil;
  const total = f ? nombreSeances(f) : 1;
  const faites = progression.seances[id] ?? (progression.terminees.includes(id) ? total : 0);
  // la séance est fixée à l'ouverture de l'écran ; une unité terminée se rejoue depuis la séance 1
  const seance = useRef(faites >= total ? 0 : faites).current;
  // révision en tête de séance si des items d'unités précédentes sont à revoir aujourd'hui
  const revision = useRef(itemsDus(progression.items, jour(), { exclureUnite: id }).length > 0).current;
  const micro = useRef(progression.reglages.micro !== false).current;
  const etapes = useMemo(() => (f ? deroule(f, profil, seance, revision, micro) : []), [f, profil, seance, revision, micro]);
  // séance interrompue plus tôt dans la journée : elle reprend à l'activité en cours
  const idEnfant = enfant?.id ?? "";
  const reprise = useRef(lireReprise(idEnfant)).current;
  const depart = useRef(positionReprise(reprise, id, seance, jour(), etapes.map((e) => e.code))).current;
  const [i, setI] = useState(depart);
  useEffect(() => debutSeance(depart > 0 ? reprise?.bilan : undefined), [debutSeance, depart, reprise]);

  // avancement à l'intérieur de l'activité en cours (0 à 1), remis à zéro à chaque activité
  const [fraction, setFraction] = useState(0);
  const suivante = useCallback(() => {
    setFraction(0);
    setI((k) => k + 1);
  }, []);

  const fini = i >= etapes.length;

  useEcranAllume(!fini);

  // l'activité en cours est notée dès son début : quoi qu'il arrive, l'enfant la retrouvera
  useEffect(() => {
    if (etapes.length === 0) return;
    if (fini) oublierReprise(idEnfant);
    else if (i > 0) garderReprise(idEnfant, { unite: id, seance, code: etapes[i]!.code, bilan: { ...bilanSeance() }, jour: jour() });
  }, [i, fini, etapes, id, seance, idEnfant, bilanSeance]);

  // geste « retour » d'Android : une entrée de plus dans l'historique le retient, le temps de demander à l'enfant
  const [quitter, setQuitter] = useState(false);
  const finiRef = useRef(fini);
  finiRef.current = fini;
  useEffect(() => {
    const retenir = () => {
      if (!window.history.state?.seance) window.history.pushState({ seance: true }, "");
    };
    retenir();
    const retour = () => {
      if (!window.location.hash.startsWith("#/unite/")) return; // l'enfant est déjà parti
      if (finiRef.current) naviguer("#/");
      else setQuitter(true);
    };
    window.addEventListener("popstate", retour);
    return () => window.removeEventListener("popstate", retour);
  }, []);
  const rester = () => {
    setQuitter(false);
    if (!window.history.state?.seance) window.history.pushState({ seance: true }, "");
  };

  // temps de lecture : compté par tranches de 15 secondes tant que l'écran est visible
  useEffect(() => {
    if (fini) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") compterTemps(15);
    }, 15_000);
    return () => window.clearInterval(t);
  }, [fini, compterTemps]);

  useEffect(() => {
    if (!f) naviguer("#/");
  }, [f]);

  const [revoir, setRevoir] = useState(false);
  useEffect(() => {
    if (!fini || etapes.length === 0) return;
    // la dernière séance valide l'unité seulement si le critère de maîtrise est atteint
    const derniere = seance + 1 >= total;
    const maitrisee = !derniere || total === 1 || estMaitrisee(bilanSeance(), profil);
    const validee = derniere && maitrisee;
    modifier((p) => ({
      ...p,
      seances: { ...p.seances, [id]: maitrisee ? Math.max(p.seances[id] ?? 0, seance + 1) : seance },
      terminees: validee && !p.terminees.includes(id) ? [...p.terminees, id] : p.terminees,
    }));
    if (!maitrisee) {
      setRevoir(true);
      void dire("CON-PROG-06");
    } else if (!derniere) void dire("CON-GEN-11");
    else void dire(UNITES.at(-1)?.unite.id === id ? "CON-PROG-09" : "CON-PROG-01");
    // fin de séance : bon moment pour envoyer les progrès
    window.setTimeout(() => void synchroniserMaintenant(), 500);
  }, [fini, etapes.length, id, modifier, dire, seance, total, bilanSeance, profil, synchroniserMaintenant]);

  if (!f) return null;
  const Courante = etapes[i]?.composant;

  return (
    <>
      <header className="barre marge">
        <BoutonRond nom="Revenir au chemin" variante="petit" onClick={() => (fini ? naviguer("#/") : setQuitter(true))}><Maison /></BoutonRond>
        <BoutonRond nom="Réécouter la consigne" variante="petit" onClick={() => void redire()}><Oreille /></BoutonRond>
        <span className="espace" />
        <div
          className="avancement"
          role="progressbar"
          aria-label={`Activité ${Math.min(i + 1, etapes.length)} sur ${etapes.length}`}
          aria-valuemin={0}
          aria-valuemax={etapes.length}
          aria-valuenow={Math.min(etapes.length, i + fraction)}
        >
          {etapes.map((e, k) => (
            <span key={k} className={k < i || fini ? "fait" : k === i ? "encours" : ""}>
              {k === i && !fini && <i style={{ "--fait": `${Math.round(fraction * 100)}%` } as CSSProperties} />}
            </span>
          ))}
        </div>
      </header>
      <main className="cahier page" style={{ flex: 1, display: "flex" }}>
        {Courante ? (
          <Courante key={i} f={f} profil={profil} onFini={suivante} avancer={setFraction} />
        ) : (
          <div className="scene avec-coin">
            <span className="fin" aria-hidden style={revoir ? { color: "var(--bleu)" } : undefined}><Etoile /></span>
            <BoutonRond nom="Revenir au chemin" variante="principal coin" onClick={() => naviguer("#/")}><Fleche /></BoutonRond>
          </div>
        )}
      </main>
      {quitter && <QuitterSeance onPartir={() => naviguer("#/")} onRester={rester} />}
    </>
  );
}
