/**
 * @description Bande de chiffres à plat (style épuré) : pour chaque chiffre, son libellé gris, le grand chiffre fin et une ligne d'écart avec la fois d'avant, verte quand ça va dans le bon sens, rouge sinon.
 * @useWhen « la dernière fois » d'un tableau de bord : dépensé, clics, visites, échanges, chacun avec son écart → utiliser `FigureBand` | quelques chiffres côte à côte sans carte autour → utiliser `FigureBand`
 * @dontUseFor grille de KPI en cartes avec objectif ou écart-type → utiliser NumberKPI | un seul chiffre héros dans un bloc → utiliser KpiPanel
 * @example <FigureBand figures={[{ key: "cost", label: "Dépensé", value: "42,36 €", current: 42.36, previous: 57.2, good: "down" }, { key: "clicks", label: "Clics", value: "9", current: 9, previous: 12, good: "up" }]} testIdPrefix="ads-last-run" />
 */
import { cn } from "../lib/utils";

export type Figure = {
  key: string;
  label: string;
  /** Le chiffre affiché, déjà mis en forme (« 42,36 € »). */
  value: string;
  /** Pour l'écart : la valeur brute et celle de la fois d'avant ; sans `previous`, « première mesure ». */
  current?: number;
  previous?: number | null;
  /** Le sens qui est une bonne nouvelle. */
  good?: "up" | "down";
  /** Remplace la ligne d'écart (« faites chez Google »). */
  note?: string;
};

function deltaLine(figure: Figure): { text: string; tone: "good" | "bad" | "flat" } | null {
  if (figure.note !== undefined) return { text: figure.note, tone: "flat" };
  if (figure.current === undefined) return null;
  if (figure.previous === undefined || figure.previous === null) return { text: "première mesure", tone: "flat" };
  const diff = Math.round((figure.current - figure.previous) * 100) / 100;
  if (diff === 0) return { text: "comme la fois d'avant", tone: "flat" };
  const better = (diff > 0 ? "up" : "down") === (figure.good ?? "up");
  return { text: `${diff > 0 ? "+" : ""}${diff.toLocaleString("fr-FR")} sur la fois d'avant`, tone: better ? "good" : "bad" };
}

export function FigureBand({ figures, testIdPrefix, className }: { figures: Figure[]; testIdPrefix: string; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-start gap-x-16 gap-y-8", className)}>
      {figures.map((figure) => {
        const delta = deltaLine(figure);
        return (
          <div key={figure.key} data-testid={`${testIdPrefix}-${figure.key}`}>
            <p className="text-sm text-slate-500">{figure.label}</p>
            <p className="mt-1 text-5xl font-light tracking-tight text-slate-900">{figure.value}</p>
            {delta ? <p className={cn("text-sm", delta.tone === "good" ? "text-emerald-600" : delta.tone === "bad" ? "text-[#D0404A]" : "text-slate-400")}>{delta.text}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
