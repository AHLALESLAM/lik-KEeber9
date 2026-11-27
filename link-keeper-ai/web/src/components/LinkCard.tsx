import { useState } from "react";
import { askAboutLink } from "../lib/ai";
import { domainOf, setNote, setStatus, type LinkItem } from "../lib/links";

interface Props {
  uid: string;
  link: LinkItem;
  onDelete: (id: string) => void;
  onTag: (tag: string) => void;
}

export default function LinkCard({ uid, link, onDelete, onTag }: Props) {
  const [editing, setEditing] = useState(false);
  const [noteText, setNoteText] = useState(link.note ?? "");
  const [asking, setAsking] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [thinking, setThinking] = useState(false);

  const description = link.summary || link.note;

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setThinking(true);
    setAnswer("");
    try {
      setAnswer(await askAboutLink(link, question));
    } catch (e) {
      console.error("ask failed", e);
      setAnswer("تعذّر الحصول على إجابة: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setThinking(false);
    }
  }

  return (
    <article className="card">
      <div className="body">
        <a className="url" dir="ltr" href={link.url} target="_blank" rel="noopener noreferrer">
          {link.url}
        </a>
        <a className="title" href={link.url} target="_blank" rel="noopener noreferrer">
          {link.title || domainOf(link.url)}
        </a>
        {description && <p>{description}</p>}
        {link.summary && link.note && <p className="muted">📝 {link.note}</p>}
        {link.status === "pending" && <p className="muted">⏳ جاري التحليل بالذكاء الاصطناعي...</p>}
        {link.status === "done" && !link.summary && (
          <p className="muted">
            <button className="tag" onClick={() => setStatus(uid, link.id, "pending")}>🔄 أعد التحليل</button>
          </p>
        )}
        {link.status === "error" && (
          <p className="muted">
            تعذّر التحليل التلقائي.{" "}
            <button className="tag" onClick={() => setStatus(uid, link.id, "pending")}>إعادة المحاولة</button>
          </p>
        )}

        <div className="tags">
          {link.tags?.map((t) => (
            <button key={t} className="tag" onClick={() => onTag(t)}>#{t}</button>
          ))}
        </div>

        <div className="tags">
          <button className="tag" onClick={() => setEditing(!editing)}>✎ {link.note ? "عدّل الوصف" : "أضف وصف"}</button>
          <button className="tag" onClick={() => setAsking(!asking)}>💬 اسأل</button>
        </div>

        {editing && (
          <div className="col">
            <textarea
              rows={3}
              placeholder="الصق وصف الفيديو أو اكتب ملاحظتك. الذكاء الاصطناعي هيستخدمه في التصنيف والبحث."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <button
              onClick={async () => {
                await setNote(uid, link.id, noteText);
                setEditing(false);
              }}
            >
              حفظ وإعادة التحليل
            </button>
          </div>
        )}

        {asking && (
          <form className="col" onSubmit={ask}>
            <input
              placeholder="اسأل عن محتوى الرابط..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button disabled={thinking}>{thinking ? "..." : "إرسال"}</button>
            {answer && <p className="answer">{answer}</p>}
          </form>
        )}
      </div>
      <button className="del" aria-label="حذف" onClick={() => confirm("حذف الرابط؟") && onDelete(link.id)}>
        ✕
      </button>
    </article>
  );
}
