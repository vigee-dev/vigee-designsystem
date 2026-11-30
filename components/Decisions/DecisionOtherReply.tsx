/**
 * @description Réponse libre sous une carte de décision : un champ « Dites ce que vous voulez », Envoyer, Annuler ; la phrase part à l'agent qui l'exécute.
 * @useWhen la personne veut répondre autre chose que oui ou non à une décision (« oui, mais à Céline ») → utiliser `DecisionOtherReply` (déjà intégré à `DecisionCard` via `onOther`)
 * @dontUseFor un formulaire à plusieurs champs → utiliser les composants Forms | un message de chat ordinaire → utiliser la zone de saisie du chat
 * @example <DecisionOtherReply onSend={(text) => reply(text)} onCancel={() => setOpen(false)} testIdPrefix="decision-42" />
 */
"use client";

import { useForm } from "react-hook-form";
import { Button } from "../Buttons/Button";
import TextArea from "../Forms/TextArea";
import { Form } from "../ui/form";

type Values = { text: string };

export function DecisionOtherReply({ onSend, onCancel, pending = false, testIdPrefix }: { onSend: (text: string) => void; onCancel: () => void; pending?: boolean; testIdPrefix: string }) {
  const form = useForm<Values>({ defaultValues: { text: "" } });
  const text = form.watch("text").trim();
  return (
    <Form {...form}>
      <form className="mt-3" onSubmit={form.handleSubmit((v) => v.text.trim() && onSend(v.text.trim()))}>
        <TextArea form={form} name="text" rows={2} white placeholder="Dites ce que vous voulez : « oui, mais envoie-les à Céline »" data-testid={`${testIdPrefix}-other-input`} />
        <div className="mt-2 flex items-center gap-2">
          <Button type="submit" pending={pending} disabled={pending || !text} data-testid={`${testIdPrefix}-other-send-btn`}>
            Envoyer à l'agent
          </Button>
          <Button type="button" variant="ghost" disabled={pending} onClick={onCancel} data-testid={`${testIdPrefix}-other-cancel-btn`}>
            Annuler
          </Button>
        </div>
      </form>
    </Form>
  );
}
