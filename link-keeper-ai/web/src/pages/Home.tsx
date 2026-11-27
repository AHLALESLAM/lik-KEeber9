import { useEffect, useMemo, useRef, useState } from "react";
import { useLinks } from "../hooks/useLinks";
import { aiSearch, analyzeLink } from "../lib/ai";
import { deleteLink, saveAnalysis, setStatus, type LinkItem } from "../lib/links";
import AddLinkForm from "../components/AddLinkForm";
import LinkCard from "../components/LinkCard";
import InstallButton from "../components/InstallButton";
import ImportPanel from "../components/ImportPanel";

export default function Home({ uid, onLogout }: { uid: string; onLogout: () => void }) {
  const { links, loading } = useLinks(uid);
  const [q, setQ] = useState("");
  const [aiIds, setAiIds] = useState<string[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const busy = useRef(new Set<string>());

  // أي رابط حالته pending يتحلل بالذكاء الاصطناعي (واحد ورا التاني)
  useEffect(() => {
    const todo = links.filter((l) => l.status === "pending" && !busy.current.has(l.id));
    if (!todo.length) return;
    todo.forEach((l) => busy.current.add(l.id));
    (async () => {
      for (const l of todo) {
        try {
          await saveAnalysis(uid, l.id, await analyzeLink(l));
        } catch (e) {
          console.error("analysis failed", e);
          await setStatus(uid, l.id, "error").catch(() => {});
        } finally {
          busy.current.delete(l.id);
        }
      }
    })();
  }, [links, uid]);

  const allTags = useMemo(() => {
    const c = new Map<string, number>();
    links.forEach((l) => l.tags?.forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([t]) => t);
  }, [links]);

  async function runAiSearch() {
    if (!q.trim()) return;
    setSearching(true);
    setError("");
    try {
      setAiIds(await aiSearch(q, links));
    } catch (e) {
      console.error(e);
      setError("تعذّر البحث بالذكاء الاصطناعي الآن");
    } finally {
      setSearching(false);
    }
  }

  // بحث عادي فوري في العنوان والوصف والوسوم والرابط
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const textMatch = (l: LinkItem) => {
    const hay = [l.title, l.summary, l.note, l.url, l.category, ...(l.tags ?? [])]
      .join(" ")
      .toLowerCase();
    return words.every((w) => hay.includes(w));
  };

  let shown: LinkItem[];
  if (aiIds) {
    const map = new Map(links.map((l) => [l.id, l]));
    shown = aiIds.map((id) => map.get(id)).filter((x): x is LinkItem => !!x);
  } else {
    shown = links.filter(textMatch);
  }
  if (tag) shown = shown.filter((l) => l.tags?.includes(tag));

  return (
    <main className="page">
      <header>
        <h1>🔗 Link Keeper</h1>
        <button className="ghost" onClick={onLogout}>خروج</button>
      </header>

      <InstallButton />

      <AddLinkForm uid={uid} />
      <ImportPanel uid={uid} links={links} />

      <div className="row">
        <input
          placeholder="ابحث في عناوين ووصف روابطك..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAiIds(null);
          }}
        />
        <button disabled={searching || !q.trim()} onClick={runAiSearch}>
          {searching ? "..." : "🔮 بالمعنى"}
        </button>
        {aiIds && <button className="ghost" onClick={() => setAiIds(null)}>مسح</button>}
      </div>
      {error && <p className="muted">{error}</p>}

      {allTags.length > 0 && (
        <div className="tags scroll">
          {allTags.map((t) => (
            <button key={t} className={`tag ${tag === t ? "on" : ""}`} onClick={() => setTag(tag === t ? null : t)}>
              #{t}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="muted">جاري التحميل...</p>}
      {!loading && shown.length === 0 && (
        <p className="muted">{q || aiIds ? "مفيش نتائج مناسبة" : "لسه مفيش روابط. أضف أول رابط!"}</p>
      )}

      <section className="list">
        {shown.map((l) => (
          <LinkCard key={l.id} uid={uid} link={l} onTag={setTag} onDelete={(id) => deleteLink(uid, id)} />
        ))}
      </section>
    </main>
  );
}
