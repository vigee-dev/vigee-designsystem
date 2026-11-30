/**
 * @description Historique daté : une ligne par entrée (date à gauche, résumé à droite, en rouge si l'entrée a échoué), qu'un clic déplie sur ses détails ; une entrée sans détail ne se déplie pas.
 * @useWhen l'historique des passages d'un automatisme avec ce qu'il a fait chaque fois → utiliser `ExpandableTimeline` | la liste des décisions passées avec leur réponse → utiliser `ExpandableTimeline`
 * @dontUseFor les étapes d'un processus en cours → utiliser StepTrail ou Stepper | un fil de discussion → utiliser le chat
 * @example <ExpandableTimeline entries={[{ key: "1", date: "lundi 30 novembre, 6 h 30", summary: "12 modification(s) · la veille : 9 clics", details: ["Exclue : « twimm »"] }]} testIdPrefix="ads-history" />
 */
"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Buttons/Button";
import { cn } from "../lib/utils";

export type TimelineEntry = { key: string; date: string; summary: ReactNode; details?: readonly string[]; failed?: boolean };

export function ExpandableTimeline({ entries, testIdPrefix, className }: { entries: TimelineEntry[]; testIdPrefix: string; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  if (entries.length === 0) return null;
  return (
    <ul className={cn("flex flex-col gap-1", className)}>
      {entries.map((entry) => {
        const details = entry.details ?? [];
        const isOpen = open === entry.key;
        return (
          <li key={entry.key} data-testid={`${testIdPrefix}-item-${entry.key}`}>
            <Button
              variant="ghost"
              subtle
              className="h-auto w-full justify-start whitespace-normal px-0 py-2 text-left font-normal"
              onClick={() => setOpen(isOpen ? null : entry.key)}
              disabled={details.length === 0}
              data-testid={`${testIdPrefix}-toggle-btn-${entry.key}`}
            >
              <span className="flex w-full flex-col gap-0.5 md:flex-row md:gap-6">
                <span className="w-56 shrink-0 text-sm text-slate-900">{entry.date}</span>
                <span className={entry.failed ? "text-sm text-[#D0404A]" : "text-sm text-slate-500"}>
                  {entry.summary}
                  {details.length > 0 ? <span className="ml-2 text-slate-300">{isOpen ? "−" : "+"}</span> : null}
                </span>
              </span>
            </Button>
            {isOpen ? (
              <ul className="mb-3 flex flex-col gap-1.5 border-l border-slate-100 pl-4 md:ml-56">
                {details.map((line, index) => (
                  <li key={`${index}-${line}`} className="text-[13px] text-slate-600">
                    {line}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
