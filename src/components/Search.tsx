import Fuse from "fuse.js";
import { Search } from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";
import Card from "@components/Card";
import slugify from "@utils/slugify";
import type { CollectionEntry } from "astro:content";

export type SearchItem = {
  title: string;
  description: string;
  data: CollectionEntry<"blog">["data"];
};

interface Props {
  searchList: SearchItem[];
}

export default function SearchBar({ searchList }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputVal, setInputVal] = useState("");
  const handleChange = (e: React.FormEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    setInputVal(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    history.replaceState(
      history.state,
      "",
      url.pathname + url.search + url.hash
    );
  };

  const fuse = useMemo(
    () =>
      new Fuse(searchList, {
        keys: ["title", "description"],
        includeMatches: true,
        minMatchCharLength: 2,
        threshold: 0.5,
      }),
    [searchList]
  );

  const query = inputVal.trim();
  const searchResults = useMemo(
    () => (query.length > 1 ? fuse.search(query) : []),
    [fuse, query]
  );

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("q") ?? "";
    setInputVal(value);
    inputRef.current?.setSelectionRange(value.length, value.length);
  }, []);

  return (
    <>
      <label className="group relative mx-auto block max-w-xl">
        <span className="sr-only">Search articles</span>
        <Search
          aria-hidden="true"
          strokeWidth={1.75}
          size={20}
          className="pointer-events-none absolute inset-y-0 left-5 my-auto text-[var(--muted-foreground)] transition-colors group-focus-within:text-[var(--blue)]"
        />
        <input
          className="block w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] py-4 pl-14 pr-5 text-base shadow-sm transition-shadow placeholder:text-[var(--muted-foreground)] focus:shadow-md"
          placeholder="Search articles…"
          type="search"
          name="search"
          value={inputVal}
          onChange={handleChange}
          autoComplete="off"
          autoFocus
          ref={inputRef}
        />
      </label>

      <div className="my-6 text-center text-sm text-[var(--muted-foreground)]">
        <p role="status" className="[overflow-wrap:anywhere]">
          {query.length < 2 ? (
            "Enter at least two characters."
          ) : searchResults.length === 0 ? (
            "No articles found. Try another keyword."
          ) : (
            <>
              {searchResults.length} {searchResults.length === 1 ? "result" : "results"} for “{query}”
            </>
          )}
        </p>
        {searchResults.length === 0 && (
          <a href="/posts" className="text-link mt-4 inline-flex items-center gap-2">
            All writing <span aria-hidden="true">→</span>
          </a>
        )}
      </div>

      <ul>
        {searchResults.map(({ item, refIndex }) => (
          <Card
            href={`/posts/${slugify(item.data)}`}
            frontmatter={item.data}
            key={`${refIndex}-${slugify(item.data)}`}
          />
        ))}
      </ul>
    </>
  );
}
