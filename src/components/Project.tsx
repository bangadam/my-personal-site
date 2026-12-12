import Card from "./Card";
import type { CollectionEntry } from "astro:content";

export interface Props {
  href?: string;
  frontmatter: CollectionEntry<"project">["data"];
}

export default function Project({ href, frontmatter }: Props) {
  return <Card href={href} frontmatter={frontmatter} secHeading={false} external />;
}
