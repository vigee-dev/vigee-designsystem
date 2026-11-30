/**
 * @description Liste de phrases courte : les premières seulement, puis « Les N autres » pour tout voir ; des lignes d'alerte en rouge en dessous ; un texte quand elle est vide.
 * @useWhen la liste des modifications d'un passage automatique, des réglages faits, des actions d'un jour → utiliser `ShortList` | une liste qui peut être longue mais dont on lit d'abord le début → utiliser `ShortList`
 * @dontUseFor un tableau à colonnes → utiliser Tables | un contenu secondaire entier à masquer → utiliser Collapsible
 * @example <ShortList lines={changes} alerts={failed} empty="Rien à modifier ce jour-là." shown={8} testIdPrefix="ads-changes" />
 */
"use client";

import { useState } from "react";
import { Button } from "../Buttons/Button";
import { cn } from "../lib/utils";

type Props = { lines: readonly string[]; alerts?: readonly string[]; empty: string; shown?: number; testIdPrefix: string; className?: string };

export function ShortList({ lines, alerts = [], empty, shown = 8, testIdPrefix, className }: Props) {
  const [all, setAll] = useState(false);
  const visible = all ? lines : lines.slice(0, shown);
  return (
    <div className={className}>
      {lines.length === 0 ? (
        <p className="text-sm text-slate-400">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((line, index) => (
            <li key={`${index}-${line}`} className="text-sm text-slate-700" data-testid={`${testIdPrefix}-item-${index}`}>
              {line}
            </li>
          ))}
        </ul>
      )}
      {lines.length > shown ? (
        <Button variant="ghost" subtle className="mt-4 px-0" onClick={() => setAll((value) => !value)} data-testid={`${testIdPrefix}-toggle-btn`}>
          {all ? "Moins" : `Les ${lines.length - shown} autres`}
        </Button>
      ) : null}
      {alerts.length > 0 ? (
        <ul className={cn("flex flex-col gap-2", lines.length > 0 ? "mt-6" : "mt-3")}>
          {alerts.map((line, index) => (
            <li key={`${index}-${line}`} className="text-sm text-[#D0404A]" data-testid={`${testIdPrefix}-alert-${index}`}>
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
