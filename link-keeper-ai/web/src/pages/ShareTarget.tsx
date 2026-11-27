import { useEffect, useState } from "react";
import { addLink, extractUrl, textWithoutUrl } from "../lib/links";

/** الصفحة اللي بتفتح لما تختار التطبيق من قائمة Share */
export default function ShareTarget({ uid }: { uid: string }) {
  const [status, setStatus] = useState("جاري الحفظ...");

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const sharedTitle = (p.get("title") ?? "").trim();
    const url = extractUrl(p.get("url"), p.get("text"), sharedTitle);

    // العنوان والوصف اللي جايين من التطبيق نفسه (يوتيوب بيبعت عنوان الفيديو مثلاً)
    const title = sharedTitle && !/^https?:\/\//i.test(sharedTitle) ? sharedTitle : "";
    const rest = textWithoutUrl(p.get("text"));
    const note = rest && rest !== title ? rest : "";

    (async () => {
      if (!url) return setStatus("لم يتم العثور على رابط في المحتوى المشارَك");
      try {
        const r = await addLink(uid, url, { title, note });
        setStatus(r === "exists" ? "الرابط محفوظ من قبل ✓" : "تم الحفظ ✓");
      } catch {
        return setStatus("تعذّر الحفظ، حاول تاني");
      }
      setTimeout(() => location.replace("/"), 900);
    })();
  }, [uid]);

  return (
    <main className="center">
      <h2>{status}</h2>
      <a href="/">فتح القائمة</a>
    </main>
  );
}
