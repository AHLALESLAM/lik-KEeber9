import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";
import { embed, GEMINI_API_KEY } from "./lib/ai";

export const semanticSearch = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30 },
  async (req) => {
    const uid = req.auth?.uid;
    if (!uid) throw new HttpsError("unauthenticated", "Sign in first");

    const query = String(req.data?.query ?? "").trim().slice(0, 300);
    if (!query) throw new HttpsError("invalid-argument", "Empty query");

    const queryVector = await embed(query, "RETRIEVAL_QUERY");

    const snap = await getFirestore()
      .collection(`users/${uid}/links`)
      .findNearest({
        vectorField: "embedding",
        queryVector,
        limit: 12,
        distanceMeasure: "COSINE",
        distanceResultField: "distance",
      })
      .get();

    const results = snap.docs.map((d) => {
      const { embedding, createdAt, ...rest } = d.data();
      return { id: d.id, ...rest, createdAt: createdAt?.toMillis?.() ?? null };
    });
    return { results };
  }
);
