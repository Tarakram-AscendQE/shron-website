import { useEffect } from "react";
import { applyHead } from "@/services/head";
import type { PageMeta } from "@/types/seo";

/** Keeps the title, description, canonical link, and share tags in step with the current page. */
export function useDocumentHead(meta: PageMeta): void {
  useEffect(() => {
    applyHead(document, meta);
  }, [meta]);
}
