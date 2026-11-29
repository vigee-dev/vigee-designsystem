/**
 * @description Visage d'une personne qui parle ou agit : sa photo, sinon ses initiales, jamais un rond vide.
 * @useWhen auteur d'un message, de la réponse à une question, de la clôture d'une demande → passer `name` (nom complet) et `src` (photo signée ou `/api/user/avatar/{id}`)
 * @dontUseFor photo de profil dans un en-tête ou une barre latérale → utiliser Avatar/Avatar | logo d'une marque ou d'un assistant → une image simple
 * @example <PersonFace name="Romain Dagnan" src={avatarUrl} size={28} />
 */
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { firstNameOf, hasPhoto, initialsOf } from "./person-name";

export function PersonFace({ name, src, size = 28, testId }: { name: string | null | undefined; src?: string | null; size?: number; testId?: string }) {
  return (
    <Avatar style={{ width: size, height: size }} className="shrink-0" data-testid={testId}>
      {hasPhoto(src) && <AvatarImage src={src} alt={firstNameOf(name) ?? "Personne"} className="object-cover" />}
      <AvatarFallback style={{ fontSize: Math.round(size * 0.4) }} className="bg-slate-200 font-medium text-slate-600">
        {initialsOf(name) ?? "?"}
      </AvatarFallback>
    </Avatar>
  );
}

export default PersonFace;
