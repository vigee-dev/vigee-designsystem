/**
 * @description Carte de décision légère : la phrase de ce qui sera fait, deux réponses (libellés au choix) et « Autre… » pour répondre librement, l'échéance en petit, des détails repliés ; une fois répondue, elle se replie sur une ligne grise (fait, refusé, sans réponse).
 * @useWhen un automatisme ou un agent attend un oui ou un non d'une personne (mettre en pause, envoyer, relever un budget) → utiliser `DecisionCard` | la même décision affichée dans un chat et en tête d'une page → utiliser `DecisionCard`
 * @dontUseFor confirmer une suppression dans une fenêtre → utiliser un dialogue de confirmation | un formulaire à plusieurs champs → utiliser les composants Forms
 * @example <DecisionCard summary="Mettre « Groupe Mat » en pause" status="pending" expiry="Sans réponse, rien ne change le 3 décembre." onDecide={(d) => answer(d)} testIdPrefix="decision-42" />
 */
"use client";

import { useState, type ReactNode } from "react";
import { PiCheckTickSingleStroke } from "../../icons/PikaIcons";
import { Button } from "../Buttons/Button";
import { cn } from "../lib/utils";
import { DecisionOtherReply } from "./DecisionOtherReply";

export type DecisionCardStatus = "pending" | "done" | "refused" | "expired";

type Props = {
  /** Ce qui sera fait si la personne dit oui. */
  summary: string;
  status: DecisionCardStatus;
  /** La ligne grise une fois répondue (« Fait », « Refusé, rien n'a changé ») ; sinon un libellé par défaut. */
  doneLabel?: string;
  yesLabel?: string;
  noLabel?: string;
  /** « Sans réponse, rien ne change le 3 décembre. » */
  expiry?: string | null;
  /** Les détails utiles, repliés derrière « Voir le détail ». */
  details?: { label: string; value: string }[];
  error?: string | null;
  /** La réponse en cours d'envoi. */
  pending?: "yes" | "no" | "other" | null;
  onDecide: (decision: "yes" | "no") => void;
  /** « Autre… » : la personne écrit ce qu'elle veut (« oui, mais à Céline ») ; absent, pas de bouton. */
  onOther?: (text: string) => void;
  /** Préfixe des data-testid : `${prefix}`, `${prefix}-yes-btn`, `${prefix}-no-btn`, `${prefix}-other-btn`, `${prefix}-details-btn`. */
  testIdPrefix: string;
  children?: ReactNode;
  className?: string;
};

const DONE_LABEL: Record<Exclude<DecisionCardStatus, "pending">, string> = {
  done: "Fait",
  refused: "Refusé, rien n'a changé",
  expired: "Sans réponse, rien n'a changé",
};

export function DecisionCard({ summary, status, doneLabel, yesLabel = "Oui, faire", noLabel = "Non", expiry, details = [], error, pending = null, onDecide, onOther, testIdPrefix, children, className }: Props) {
  const [open, setOpen] = useState(false);
  const [writing, setWriting] = useState(false);

  if (status !== "pending") {
    const ok = status === "done";
    return (
      <div data-testid={testIdPrefix} className={cn("mt-2 flex items-start gap-2 text-[13px] leading-snug text-slate-500", className)}>
        {ok ? <PiCheckTickSingleStroke className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> : <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />}
        <span>
          <span className={ok ? "text-slate-700" : ""}>{doneLabel ?? DONE_LABEL[status]}</span> · {summary}
        </span>
      </div>
    );
  }

  return (
    <div data-testid={testIdPrefix} className={cn("mt-2 mb-1 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-slate-200/80", className)}>
      <p className="text-[14.5px] leading-snug text-slate-900">{summary}</p>
      {children}
      {details.length > 0 ? (
        open ? (
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[12.5px]">
            {details.map((detail) => (
              <div key={detail.label} className="contents">
                <dt className="text-slate-400">{detail.label}</dt>
                <dd className="break-words text-slate-600">{detail.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Button variant="link" subtle className="mt-1 h-auto p-0 text-[12.5px] text-slate-400" onClick={() => setOpen(true)} data-testid={`${testIdPrefix}-details-btn`}>
            Voir le détail
          </Button>
        )
      ) : null}
      {error ? <p className="mt-2 text-[12.5px] text-[#D0404A]">{error}</p> : null}
      {writing && onOther ? (
        <DecisionOtherReply onSend={onOther} onCancel={() => setWriting(false)} pending={pending === "other"} testIdPrefix={testIdPrefix} />
      ) : (
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button onClick={() => onDecide("yes")} pending={pending === "yes"} disabled={pending !== null} data-testid={`${testIdPrefix}-yes-btn`}>
          {yesLabel}
        </Button>
        <Button variant="ghost" onClick={() => onDecide("no")} pending={pending === "no"} disabled={pending !== null} data-testid={`${testIdPrefix}-no-btn`}>
          {noLabel}
        </Button>
        {onOther ? (
          <Button variant="ghost" onClick={() => setWriting(true)} disabled={pending !== null} data-testid={`${testIdPrefix}-other-btn`}>
            Autre…
          </Button>
        ) : null}
        {expiry ? <span className="ml-auto text-[12px] text-slate-400">{expiry}</span> : null}
      </div>
      )}
    </div>
  );
}
