import { ArrowRight, ArrowUpRight } from "lucide-react";
import Datetime from "./Datetime";
import type { CollectionEntry } from "astro:content";

export interface Props {
  href?: string;
  frontmatter: Pick<CollectionEntry<"blog">["data"], "title" | "pubDatetime" | "description">;
  secHeading?: boolean;
  external?: boolean;
}

export default function Card({
  href,
  frontmatter,
  secHeading = true,
  external = false,
}: Props) {
  const { title, pubDatetime, description } = frontmatter;
  const Heading = secHeading ? "h2" : "h3";
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const row = "flex items-start gap-4 py-6 sm:gap-8 sm:py-8";
  const content = (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:gap-8">
        <Datetime datetime={pubDatetime} className="sm:w-24 sm:shrink-0 sm:pt-1" />
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <Heading className="text-lg font-medium leading-snug tracking-[-0.025em] transition-colors group-hover:text-[var(--blue)] group-focus-visible:text-[var(--blue)] sm:text-xl">
            {title}
            {external && href && <span className="sr-only"> (opens in a new tab)</span>}
          </Heading>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
            {description}
          </p>
        </div>
      </div>
      {href && (
        <Arrow
          size={18}
          strokeWidth={1.6}
          className={`mt-1 shrink-0 text-[var(--muted-foreground)] transition group-hover:text-[var(--blue)] group-focus-visible:text-[var(--blue)] motion-safe:group-hover:translate-x-1 ${
            external ? "motion-safe:group-hover:-translate-y-1" : ""
          }`}
          aria-hidden="true"
        />
      )}
    </>
  );

  return (
    <li className="border-b border-[var(--border)] first:border-t">
      {href ? (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={`group ${row}`}
        >
          {content}
        </a>
      ) : (
        <div className={row}>{content}</div>
      )}
    </li>
  );
}
