"use client";

import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Topbar() {
  return (
    <div className="topbar">
      <button
        type="button"
        className="hsearch-trigger"
        onClick={() => window.dispatchEvent(new Event("open-search"))}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        Search 500+ tools…
        <kbd>⌘K</kbd>
      </button>

      <div className="top-actions">
        <Link href="/docs" className="top-link">
          Docs
        </Link>
        <a
          href="https://github.com/rushi1717/toolwebsite"
          className="top-link top-github"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.2a9.8 9.8 0 00-3.1 19.1c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.3-1.3-3.3-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.3 9.3 0 014.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.8 9.8 0 0012 2.2z" />
          </svg>
          GitHub
        </a>
        <ThemeToggle />
        <span className="local-pill">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
            <path d="M8 10.5V8a4 4 0 018 0v2.5" />
          </svg>
          100% Local • Zero Data Uploads
        </span>
      </div>
    </div>
  );
}