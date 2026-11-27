import { useState } from "react";
import { extractItems } from "../lib/importItems";
import { upsertLink, type LinkItem } from "../lib/links";

const META_SITES = /instagram\.com|facebook\.com|fb\.watch|fb\.com|tiktok\.com/i;

export default function ImportPanel({ uid, links }: { uid: string; links: LinkItem[] }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function copyForMetaAI() {
    const need = links
      .filter((l) => META_SITES.test(l.url) && !l.summary && !l.note)
      .map((l) => l.url);
    if (!need.length) return setMsg("كل روابط انستجرام وفيسبوك عندك ليها وصف بالفعل");
    const prompt = `حلّلي الروابط دي، وارجعلي جدول بالأعمدة: النوع | الحساب أو المصدر | وصف المحتوى في جملة | اللينك.
لو مش قادر تفتح رابط اكتب "غير معروف" ومتخمّنش.

${need.join("\n")}`;
    try {
      await navigator.clipboard.writeText(prompt);
      setMsg(`تم نسخ ${need.length} رابط. الصقهم عند Meta AI، وبعدها الصق رده هنا.`);
    } catch {
      setText(prompt);
      setMsg("انسخ النص ده يدوياً وادّيه لـ Meta AI.");
    }
  }

  async function run() {
    if (!text.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const items = await extractItems(text);
      if (!items.length) return setMsg("ماقدرتش ألاقي روابط في النص ده");
      let added = 0;
      let updated = 0;
      let failed = 0;
      for (const it of items) {
        try {
          const r = await upsertLink(uid, it.url, { title: it.title, note: it.note });
          if (r === "added") added++;
          else updated++;
        } catch {
          failed++;
        }
      }
      setMsg(`تمت إضافة ${added} وتحديث ${updated}${failed ? ` (فشل ${failed})` : ""} ✓`);
      setText("");
    } catch (e) {
      console.error(e);
      setMsg("حصلت مشكلة أثناء الاستيراد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="col">
      <button className="ghost" onClick={() => setOpen(!open)}>
        {open ? "إخفاء" : "📥 استيراد من Meta AI أو أي نص"}
      </button>
      {open && (
        <div className="col">
          <p className="muted">
            ادّي Meta AI الروابط (انسخهم من الزر اللي تحت)، وبعدين الصق رده هنا. التطبيق هيضيف كل رابط
            ومعاه وصفه.
          </p>
          <button className="ghost" onClick={copyForMetaAI}>📋 انسخ روابط انستا/فيس اللي ملهاش وصف</button>
          <textarea
            rows={7}
            placeholder="الصق هنا رد Meta AI (جدول أو قايمة فيها روابط ووصف)"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button disabled={busy || !text.trim()} onClick={run}>{busy ? "جاري الاستيراد..." : "استيراد"}</button>
        </div>
      )}
      {msg && <p className="muted">{msg}</p>}
    </div>
  );
}
