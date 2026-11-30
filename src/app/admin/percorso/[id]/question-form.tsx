import { Save, Trash2 } from "lucide-react";
import { deleteQuestion, saveQuestion } from "@/lib/course-admin-actions";
import { ConfirmButton } from "../../../confirm-button";

type Q = { id: number; text: string; options: string[]; correct: number; explanation: string; active: boolean };

export function QuestionForm({ topicId, level, q }: { topicId: number; level: number; q?: Q }) {
  return (
    <form action={saveQuestion} className="cq-form">
      <input type="hidden" name="topic" value={topicId} /><input type="hidden" name="level" value={level} />
      {q && <input type="hidden" name="id" value={q.id} />}
      <label className="keyf"><span>Domanda</span><textarea name="text" rows={2} required maxLength={500} defaultValue={q?.text} /></label>
      <p className="meta">Da 2 a 4 risposte. Il pallino indica quella giusta; nel quiz vengono mescolate.</p>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="cq-opt">
          <input type="radio" name="correct" value={i} required defaultChecked={(q?.correct ?? 0) === i} aria-label={`La risposta ${i + 1} è quella giusta`} />
          <input name={`o${i}`} required={i < 2} maxLength={250} defaultValue={q?.options[i] ?? ""} placeholder={`Risposta ${i + 1}${i < 2 ? "" : " (facoltativa)"}`} aria-label={`Risposta ${i + 1}`} />
        </div>
      ))}
      <label className="keyf"><span>Spiegazione (compare nella correzione)</span><textarea name="explanation" rows={2} maxLength={600} defaultValue={q?.explanation} /></label>
      <div className="cq-acts">
        <label className="switch"><input type="checkbox" name="active" defaultChecked={q?.active ?? true} /><i /><span>Attiva</span></label>
        <button className="btn small"><Save size={14} /> {q ? "Salva" : "Aggiungi la domanda"}</button>
        {q && <ConfirmButton className="btn small danger" formAction={deleteQuestion} formNoValidate message="Eliminare questa domanda?"><Trash2 size={14} /> Elimina</ConfirmButton>}
      </div>
    </form>
  );
}
