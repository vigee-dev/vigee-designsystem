/**
 * Prénom, initiales et présence d'une photo à partir d'un nom complet.
 * Règles pures, sans React, partagées par `PersonFace` et `SpeakerName`.
 */

/** Le prénom d'un nom complet ; `null` sans nom lisible. */
export function firstNameOf(fullName: string | null | undefined): string | null {
  const first = (fullName ?? "").trim().split(/\s+/)[0];
  return first ? first : null;
}

/** Une ou deux initiales en majuscules ; `null` sans nom lisible. */
export function initialsOf(fullName: string | null | undefined): string | null {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return null;
  const letters = parts.length === 1 ? parts[0].slice(0, 1) : `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`;
  return letters.toLocaleUpperCase("fr-FR");
}

/** Vrai si l'adresse de la photo en est vraiment une (« / » ou vide = pas de photo). */
export function hasPhoto(src: string | null | undefined): src is string {
  return !!src && src !== "/" && src.trim().length > 0;
}
