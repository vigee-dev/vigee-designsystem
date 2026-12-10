/**
 * @description Affiche un nombre animé qui défile jusqu'à sa valeur cible dès que le composant entre dans le viewport.
 * @useWhen afficher un KPI chiffré avec effet d'animation au scroll → utiliser NumberTicker | mettre en valeur un compteur (CA, utilisateurs, score) sur une page de dashboard ou landing | animer un chiffre en sens inverse (countdown) → passer direction="down"
 * @dontUseFor valeur non numérique ou texte formaté complexe → utiliser KPI | affichage statique sans animation → utiliser NumberKPI
 * @example <NumberTicker value={42000} direction="up" delay={0.3} className="text-4xl font-bold" /> | <NumberTicker value={96.9} decimals={1} locale="fr-FR" />
 */
"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring } from "framer-motion";

import { cn } from "../lib/utils";

export default function NumberTicker({
  value,
  direction = "up",
  delay = 0,
  className,
  decimals = 0,
  locale = "en-US",
}: {
  value: number;
  direction?: "up" | "down";
  className?: string;
  delay?: number; // delay in s
  /** Décimales affichées au plus (0 par défaut : un entier). */
  decimals?: number;
  /** Langue du format des nombres (« fr-FR » : 1 234,5). */
  locale?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(direction === "down" ? value : 0);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: "0px" });

  useEffect(() => {
    isInView &&
      setTimeout(() => {
        motionValue.set(direction === "down" ? 0 : value);
      }, delay * 1000);
  }, [motionValue, isInView, delay, value, direction]);

  const format = (n: number) => Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(Number(n.toFixed(decimals)));

  useEffect(
    () =>
      springValue.on("change", latest => {
        if (ref.current) {
          ref.current.textContent = Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(Number(latest.toFixed(decimals)));
        }
      }),
    [springValue, locale, decimals]
  );

  // Le nombre de départ est écrit dès le rendu : une valeur à 0 ne bouge jamais et restait vide.
  return (
    <span className={cn("inline-block tabular-nums text-black dark:text-white tracking-wider", className)} ref={ref}>
      {format(direction === "down" ? value : 0)}
    </span>
  );
}
