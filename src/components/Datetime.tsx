import { LOCALE } from "@config";

export interface Props {
  datetime: string | Date;
  size?: "sm" | "lg";
  className?: string;
}

export default function Datetime({ datetime, size = "sm", className }: Props) {
  const date = new Date(datetime);
  return (
    <time
      dateTime={date.toISOString()}
      className={`whitespace-nowrap tabular-nums text-[var(--muted-foreground)] ${
        size === "sm" ? "text-[13px]" : "text-sm"
      } ${className ?? ""}`}
    >
      {date.toLocaleDateString(LOCALE, {
        year: "numeric",
        month: "short",
        day: "2-digit",
      })}
    </time>
  );
}
