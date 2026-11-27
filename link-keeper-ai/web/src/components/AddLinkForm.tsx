import { useState } from "react";
import { addLink, extractUrl, textWithoutUrl } from "../lib/links";

export default function AddLinkForm({ uid }: { uid: string }) {
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const url = extractUrl(value) ?? (/^[\w-]+(\.[\w-]+)+/.test(value.trim()) ? "https://" + value.trim() : null);
    if (!url) return setMsg("الرابط غير صحيح");
    setBusy(true);
    try {
      // لو لصقت كابشن مع الرابط، بيتحفظ كوصف
      const r = await addLink(uid, url, { note: textWithoutUrl(value) });
      setMsg(r === "exists" ? "الرابط محفوظ من قبل" : "تم الحفظ ✓");
      if (r === "added") setValue("");
    } catch {
      setMsg("حصلت مشكلة، حاول تاني");
    } finally {
      setBusy(false);
      setTimeout(() => setMsg(""), 2500);
    }
  }

  return (
    <form className="row" onSubmit={submit}>
      <input
        dir="ltr"
        placeholder="الصق الرابط هنا"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button disabled={busy || !value.trim()}>إضافة</button>
      {msg && <span className="msg">{msg}</span>}
    </form>
  );
}
