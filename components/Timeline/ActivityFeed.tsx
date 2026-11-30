/**
 * @description Fil d'activité : une ligne par événement, l'avatar de qui l'a fait (une personne ou un agent), la phrase, la date en petit ; un clic déplie le détail quand il y en a ; en attente en ambre, en échec en rouge.
 * @useWhen montrer tout ce qui s'est passé sur un sujet, réglages automatiques et décisions humaines mêlés (« Romain a validé… ») → utiliser `ActivityFeed` | une timeline lisible où l'on voit qui a fait quoi → utiliser `ActivityFeed`
 * @dontUseFor les étapes d'un processus en cours → utiliser StepTrail | un historique sans auteur → utiliser ExpandableTimeline | un fil de discussion → utiliser le chat
 * @example <ActivityFeed items={[{ key: "1", avatar: <PersonFace name="Romain" />, text: "Romain a validé : mettre « Groupe Mat » en pause", date: "lundi 30 novembre, 9 h 52", tone: "good" }]} testIdPrefix="ads-activity" />
 */
"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../Buttons/Button";
import { cn } from "../lib/utils";

export type ActivityItem = {
  key: string;
  avatar: ReactNode;
  text: string;
  date: string;
  details?: readonly string[];
  tone?: "neutral" | "good" | "bad" | "waiting";
};

const TONE: Record<NonNullable<ActivityItem["tone"]>, string> = {
  neutral: "text-slate-800",
  good: "text-slate-800",
  bad: "text-[#D0404A]",
  waiting: "text-amber-700",
};

export function ActivityFeed({ items, empty, testIdPrefix, className }: { items: ActivityItem[]; empty?: string; testIdPrefix: string; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  if (items.length === 0) return empty ? <p className={cn("text-sm text-slate-400", className)}>{empty}</p> : null;
  return (
    <ol className={cn("flex flex-col", className)}>
      {items.map((item, index) => {
        const details = item.details ?? [];
        const isOpen = open === item.key;
        return (
          <li key={item.key} className="relative flex gap-3 pb-5" data-testid={`${testIdPrefix}-item-${item.key}`}>
            {index < items.length - 1 ? <span className="absolute left-[13px] top-8 bottom-0 w-px bg-slate-100" /> : null}
            <span className="relative shrink-0">{item.avatar}</span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className={cn("text-sm leading-snug", TONE[item.tone ?? "neutral"])}>{item.text}</p>
              <div className="mt-0.5 flex items-center gap-3">
                <span className="text-xs text-slate-400">{item.date}</span>
                {details.length > 0 ? (
                  <Button variant="link" subtle className="h-auto p-0 text-xs text-slate-400" onClick={() => setOpen(isOpen ? null : item.key)} data-testid={`${testIdPrefix}-toggle-btn-${item.key}`}>
                    {isOpen ? "Masquer le détail" : `Voir le détail (${details.length})`}
                  </Button>
                ) : null}
              </div>
              {isOpen ? (
                <ul className="mt-2 flex flex-col gap-1">
                  {details.map((line, i) => (
                    <li key={`${i}-${line}`} className="text-[13px] text-slate-500">
                      {line}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
