import { SITE } from "@config";
import type { CollectionEntry } from "astro:content";
import { previewCard } from "./card";

export default ({ data: { title, author } }: CollectionEntry<"blog">) =>
  previewCard({
    kind: "post",
    title,
    subtitle:
      author === SITE.title ? `By ${author}` : `By ${author} · ${SITE.title}`,
  });
