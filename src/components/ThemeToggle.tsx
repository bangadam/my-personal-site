import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  return (
    <button type="button" data-theme-toggle="" className="header-action theme-toggle">
      <span className="dark:hidden">
        <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="hidden dark:block">
        <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Switch to light mode</span>
      </span>
    </button>
  );
}
