/**
 * @description Étapes verticales en pastilles (cochée, en cours, à venir) qui se déroulent vers le bas avec l'avancement ; chaque pastille peut être cliquable pour y placer l'avancement, et la pastille en cours se glisse comme un curseur vers une autre étape. Une étape peut porter une phrase sous son titre et une mention à droite (qui la tient, sa durée).
 * @useWhen sous-étapes d'une étape de frise (cadrage, développement) qu'on lit d'un coup d'œil et qu'on peut avancer ou faire revenir d'un clic ou en glissant → utiliser `StepTrail` | montrer ce qui est franchi, l'étape en cours et seulement la suivante → utiliser `StepTrail`
 * @dontUseFor formulaire découpé en étapes avec navigation suivant/précédent → utiliser Stepper | liste de vérifications réussies ou échouées → utiliser une liste à coches
 * @example <StepTrail steps={[{ key: "code", label: "Étude du code", mark: "done" }, { key: "internal", label: "Étude interne", mark: "current", aside: "Vigee · 2 h" }, { key: "validation", label: "Validation interne", mark: "next" }]} onSelect={(key) => move(key)} testIdPrefix="scoping-step" />
 */
"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { PiCheckTickCircleSolid } from "../../icons/PikaIcons";
import { Button } from "../Buttons/Button";
import { cn } from "../lib/utils";

export type StepTrailMark = "done" | "current" | "next";

export type StepTrailItem = {
  key: string;
  label: string;
  mark: StepTrailMark;
  /** Une phrase sous le titre. */
  hint?: string | null;
  /** Une mention discrète à droite du titre : qui tient l'étape, sa durée. */
  aside?: string | null;
  /** Cette étape se lit seulement, même quand les autres se choisissent. */
  readOnly?: boolean;
};

/** La couleur de l'étape en cours : celle de la grande étape qui porte ces sous-étapes. */
export type StepTrailTone = "amber" | "sky" | "violet" | "emerald";

const TONE: Record<StepTrailTone, { track: string; spin: string; target: string; grab: string }> = {
  amber: { track: "border-amber-200", spin: "border-t-amber-500", target: "bg-amber-50 ring-amber-200", grab: "ring-amber-200" },
  sky: { track: "border-sky-200", spin: "border-t-sky-500", target: "bg-sky-50 ring-sky-200", grab: "ring-sky-200" },
  violet: { track: "border-violet-200", spin: "border-t-violet-500", target: "bg-violet-50 ring-violet-200", grab: "ring-violet-200" },
  emerald: { track: "border-emerald-200", spin: "border-t-emerald-500", target: "bg-emerald-50 ring-emerald-200", grab: "ring-emerald-200" },
};

type Props = {
  steps: StepTrailItem[];
  /** Couleur de la pastille en cours ; ambre par défaut. */
  tone?: StepTrailTone;
  /** Un clic sur une pastille, ou le curseur lâché dessus ; sans lui, les pastilles se lisent seulement. */
  onSelect?: (key: string) => void;
  /** Clé de l'étape où l'on est : sa pastille n'est pas cliquable. */
  activeKey?: string;
  disabled?: boolean;
  /** Préfixe des data-testid : `${prefix}-${key}-btn`. */
  testIdPrefix?: string;
  className?: string;
};

/** La marque : cochée en vert, en cours (anneau qui tourne, à la couleur de l'étape), à venir en pointillé. */
function Mark({ mark, tone }: { mark: StepTrailMark; tone: StepTrailTone }) {
  if (mark === "done") return <PiCheckTickCircleSolid className="h-4 w-4 shrink-0 text-emerald-500" />;
  if (mark === "current") {
    return (
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        <span className={cn("absolute inset-0 rounded-full border-2", TONE[tone].track)} />
        <span className={cn("absolute inset-0 animate-[spin_1.2s_linear_infinite] rounded-full border-2 border-transparent motion-reduce:animate-none", TONE[tone].spin)} />
      </span>
    );
  }
  return <span className="h-4 w-4 shrink-0 rounded-full border-2 border-dashed border-slate-300" />;
}

const LABEL_CLASS: Record<StepTrailMark, string> = {
  current: "text-[13px] font-medium text-slate-800",
  done: "text-[13px] font-normal text-slate-500 hover:text-slate-700",
  next: "text-[13px] font-normal text-slate-400 hover:text-slate-600",
};

function Text({ item }: { item: StepTrailItem }) {
  return (
    <span className="flex min-w-0 flex-col items-start text-left">
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className={LABEL_CLASS[item.mark]}>{item.label}</span>
        {item.aside ? <span className="text-[11px] font-normal text-slate-400">{item.aside}</span> : null}
      </span>
      {item.hint ? <span className="text-xs font-normal text-slate-500">{item.hint}</span> : null}
    </span>
  );
}

export function StepTrail({ steps, tone = "amber", onSelect, activeKey, disabled, testIdPrefix = "step-trail", className }: Props) {
  const rows = useRef(new Map<string, HTMLElement>());
  const origin = useRef(0);
  const [drag, setDrag] = useState<{ offset: number; target: string | null } | null>(null);

  const current = activeKey ?? steps.find((step) => step.mark === "current")?.key;
  const selectable = (item: StepTrailItem) => !!onSelect && !disabled && !item.readOnly && item.key !== current;
  const canDrag = !!onSelect && !disabled && steps.some(selectable);

  /** L'étape sous le curseur : celle dont la ligne contient le pointeur, parmi celles qu'on peut choisir. */
  const targetAt = (clientY: number): string | null => {
    for (const item of steps) {
      const row = rows.current.get(item.key);
      if (!row || !selectable(item)) continue;
      const box = row.getBoundingClientRect();
      if (clientY >= box.top - 3 && clientY <= box.bottom + 3) return item.key;
    }
    return null;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (!canDrag) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    origin.current = event.clientY;
    setDrag({ offset: 0, target: null });
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (!drag) return;
    setDrag({ offset: event.clientY - origin.current, target: targetAt(event.clientY) });
  };
  const onPointerUp = () => {
    if (!drag) return;
    const target = drag.target;
    setDrag(null);
    if (target && onSelect) onSelect(target);
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)} data-testid={`${testIdPrefix}-area`}>
      {steps.map((item) => {
        const isTarget = drag?.target === item.key;
        const handle =
          item.key === current && canDrag ? (
            <span
              role="slider"
              aria-orientation="vertical"
              aria-label="Glisser pour changer d'étape"
              aria-valuetext={item.label}
              tabIndex={-1}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => setDrag(null)}
              style={drag ? { transform: `translateY(${drag.offset}px)` } : undefined}
              className={cn("relative z-10 flex shrink-0 touch-none cursor-grab rounded-full bg-white", drag && "cursor-grabbing shadow-md ring-2", drag && TONE[tone].grab)}
              data-testid={`${testIdPrefix}-cursor-area`}
            >
              <Mark mark={item.mark} tone={tone} />
            </span>
          ) : (
            <Mark mark={item.mark} tone={tone} />
          );
        const rowClass = cn("w-fit rounded-md transition-colors", isTarget && "ring-1", isTarget && TONE[tone].target);
        return (
          <div
            key={item.key}
            ref={(node) => {
              if (node) rows.current.set(item.key, node);
              else rows.current.delete(item.key);
            }}
            className={rowClass}
          >
            {selectable(item) ? (
              <Button
                variant="ghost"
                onClick={() => onSelect?.(item.key)}
                className="h-auto w-fit items-start justify-start gap-2 p-0 hover:bg-transparent disabled:opacity-100"
                data-testid={`${testIdPrefix}-${item.key}-btn`}
              >
                <span className="mt-px flex">{handle}</span>
                <Text item={item} />
              </Button>
            ) : (
              <span className="flex w-fit items-start gap-2" data-testid={onSelect ? `${testIdPrefix}-${item.key}-btn` : `${testIdPrefix}-${item.key}`}>
                <span className="mt-px flex">{handle}</span>
                <Text item={item} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
