/**
 * @description Top numéroté sobre : un rang gris clair, un titre, la phrase de chiffres dessous, puis la provenance en gris ; tient dans une colonne étroite ; un texte quand la liste est vide.
 * @useWhen les 3 meilleures annonces, pages ou campagnes avec leurs chiffres en une phrase → utiliser `TopList` | un classement où les chiffres sont du texte et non des montants → utiliser `TopList`
 * @dontUseFor classement de personnes avec avatar et montants en devise → utiliser Ranking | ventilation d'un total en parts → utiliser BreakdownList
 * @example <TopList items={[{ key: "a", title: "Sur mesure, au forfait", subtitle: "Développement sur mesure", figures: "7 clics · 50,73 € · 3 visites qui lisent" }]} empty="Pas encore d'annonce cliquée." testIdPrefix="ads-top" />
 */
import { cn } from "../lib/utils";

export type TopListItem = { key: string; title: string; subtitle?: string; figures: string };

export function TopList({ items, empty, testIdPrefix, className }: { items: TopListItem[]; empty: string; testIdPrefix: string; className?: string }) {
  if (items.length === 0) return <p className={cn("text-sm text-slate-400", className)}>{empty}</p>;
  return (
    <ol className={cn("flex flex-col gap-5", className)}>
      {items.map((item, index) => (
        <li key={item.key} className="flex items-baseline gap-4" data-testid={`${testIdPrefix}-item-${index + 1}`}>
          <span className="w-5 shrink-0 text-xl font-light text-slate-300">{index + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
            <p className="mt-0.5 text-sm text-slate-600">{item.figures}</p>
            {item.subtitle ? <p className="mt-0.5 truncate text-xs text-slate-400">{item.subtitle}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
