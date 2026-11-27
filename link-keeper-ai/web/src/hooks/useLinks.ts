import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import type { LinkItem } from "../lib/links";

export function useLinks(uid: string) {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "users", uid, "links"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      setLinks(
        snap.docs.map((d) => {
          const { embedding, createdAt, ...rest } = d.data({ serverTimestamps: "estimate" });
          return { id: d.id, ...rest, createdAt: createdAt?.toMillis?.() ?? null } as LinkItem;
        })
      );
      setLoading(false);
    });
  }, [uid]);

  return { links, loading };
}
