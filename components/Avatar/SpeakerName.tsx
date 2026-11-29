/**
 * @description Nom de qui parle, au-dessus d'une bulle de message : le prénom d'une personne, ou un libellé (« Assistant Vigee · relu par Romain ») suivi d'une pastille (« IA »).
 * @useWhen fil de conversation avec plusieurs interlocuteurs → au-dessus de chaque bulle reçue | message d'un assistant automatique → `label` + `tag="IA"`
 * @dontUseFor ligne d'historique (changement de statut) → texte simple | ses propres messages → rien, on sait qui on est
 * @example <SpeakerName name="Romain Dagnan" /> · <SpeakerName label="Assistant Vigee" tag="IA" />
 */
import { firstNameOf } from "./person-name";

export function SpeakerName({ name, label, tag, align = "start", testId }: { name?: string | null; label?: string; tag?: string; align?: "start" | "end"; testId?: string }) {
  const text = label ?? firstNameOf(name);
  if (!text) return null;
  return (
    <span className={`mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 ${align === "end" ? "justify-end" : ""}`} data-testid={testId}>
      {text}
      {tag && <span className="rounded-full bg-slate-200 px-1.5 py-px text-[10px] font-semibold text-slate-600">{tag}</span>}
    </span>
  );
}

export default SpeakerName;
