import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { analyze, embed, GEMINI_API_KEY } from "./lib/ai";
import { fetchMeta } from "./lib/fetchMeta";

export const processLink = onDocumentCreated(
  {
    document: "users/{uid}/links/{linkId}",
    secrets: [GEMINI_API_KEY],
    timeoutSeconds: 120,
    memory: "512MiB",
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const { url } = snap.data() as { url: string };

    try {
      let meta = { title: "", description: "", image: "", text: "" };
      try {
        meta = await fetchMeta(url);
      } catch (e) {
        console.warn("fetchMeta failed, continuing with URL only", e);
      }

      const a = await analyze({ url, ...meta });
      const embedding = await embed(
        `${a.title}\n${a.summary}\n${a.tags.join(" ")}\n${a.category}`,
        "RETRIEVAL_DOCUMENT"
      );

      await snap.ref.update({
        title: a.title,
        summary: a.summary,
        tags: a.tags,
        category: a.category,
        image: meta.image,
        domain: new URL(url).hostname.replace(/^www\./, ""),
        embedding: FieldValue.vector(embedding),
        status: "done",
      });
    } catch (e) {
      console.error("processLink failed", e);
      await snap.ref.update({ status: "error" });
    }
  }
);
