type P = { titre?: string };
const base = { fill: "none", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

export const Maison = (_: P) => (<svg {...base} aria-hidden><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></svg>);
export const Oreille = (_: P) => (<svg {...base} aria-hidden><path d="M7 9.5a5.5 5.5 0 1 1 11 0c0 3-2.4 3.9-3.3 6.2-.6 1.7-1.4 3.8-4 3.8A2.9 2.9 0 0 1 7.6 17" /><path d="M10.5 9.8a2 2 0 1 1 4 0c0 1.2-1.1 1.6-1.6 2.6" /></svg>);
/** « Je n'entends pas » : la barre distingue les deux réponses sans compter sur la couleur. */
export const OreilleBarree = (_: P) => (<svg {...base} aria-hidden><path d="M7 9.5a5.5 5.5 0 1 1 11 0c0 3-2.4 3.9-3.3 6.2-.6 1.7-1.4 3.8-4 3.8A2.9 2.9 0 0 1 7.6 17" /><path d="M10.5 9.8a2 2 0 1 1 4 0c0 1.2-1.1 1.6-1.6 2.6" /><path d="M3.5 20.5l17-17" /></svg>);
export const HautParleur = (_: P) => (<svg {...base} aria-hidden><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>);
export const Fleche = (_: P) => (<svg {...base} aria-hidden><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
export const Coche = (_: P) => (<svg {...base} aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const Cadenas = (_: P) => (<svg {...base} aria-hidden><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>);
export const Gomme = (_: P) => (<svg {...base} aria-hidden><path d="m14.5 4.5 5 5L11 18H6l-2-2z" /><path d="M9.5 9.5l5 5" /><path d="M11 18h9" /></svg>);
export const Etoile = (_: P) => (<svg {...base} aria-hidden><path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></svg>);
export const Parler = (_: P) => (<svg {...base} aria-hidden><path d="M5 21v-3.6A7 7 0 0 1 3 12.5 6.8 6.8 0 0 1 9.8 5.6c3.4 0 5.9 2.4 6.2 5.6l1.5 2.5c.3.4 0 .9-.5.9h-1.2v1.8a1.8 1.8 0 0 1-1.8 1.8H12V21" /><path d="M19.2 8.6a4 4 0 0 1 0 4.8" /><path d="M21.4 6.6a7 7 0 0 1 0 8.8" /></svg>);
export const Pouce = (_: P) => (<svg {...base} aria-hidden><path d="M7.5 10.5v9H4.5v-9z" /><path d="M7.5 10.5 11 4c1.4 0 2.3 1.1 2 2.5l-.7 3H18a2 2 0 0 1 2 2.3l-1.1 6.2a2 2 0 0 1-2 1.5H7.5" /></svg>);
export const Interrogation = (_: P) => (<svg {...base} aria-hidden><path d="M8.5 8.5a3.5 3.5 0 1 1 5.2 3c-1.1.6-1.7 1.3-1.7 2.5v.5" /><path d="M12 18.5v.5" /></svg>);
export const Micro = (_: P) => (<svg {...base} aria-hidden><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M6 11.5a6 6 0 0 0 12 0" /><path d="M12 17.5V21" /></svg>);
export const VisageContent = (_: P) => (<svg {...base} aria-hidden><circle cx="12" cy="12" r="8.5" /><path d="M8.5 14a4.2 4.2 0 0 0 7 0" /><path d="M9 9.5v.5M15 9.5v.5" /></svg>);
export const VisageMoyen = (_: P) => (<svg {...base} aria-hidden><circle cx="12" cy="12" r="8.5" /><path d="M8.5 15h7" /><path d="M9 9.5v.5M15 9.5v.5" /></svg>);
export const VisageTriste = (_: P) => (<svg {...base} aria-hidden><circle cx="12" cy="12" r="8.5" /><path d="M8.5 16a4.2 4.2 0 0 1 7 0" /><path d="M9 9.5v.5M15 9.5v.5" /></svg>);
export const Rond = (_: P) => (<svg {...base} aria-hidden><circle cx="12" cy="12" r="7.5" /></svg>);
export const Triangle = (_: P) => (<svg {...base} aria-hidden><path d="M12 4.5 20 19H4z" /></svg>);
export const Carre = (_: P) => (<svg {...base} aria-hidden><rect x="5" y="5" width="14" height="14" rx="1.5" /></svg>);
export const Engrenage = (_: P) => (<svg {...base} aria-hidden><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6" /><circle cx="12" cy="12" r="6.3" /></svg>);
