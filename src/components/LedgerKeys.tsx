"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// The ledger under the hands: one small map of quiet keys.
//   esc      blur the field you're typing in, else return to the index
//   ↑ / ↓    walk the discography rows (focus doubles as cover reveal)
//   ← / →    previous / next release on /r pages
//   /        focus search on the wall
export default function LedgerKeys() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // Shift+arrows keep the browser's own meaning (selection, scrolling).
      // "/" is left alone: on some layouts it needs Shift.
      if (event.shiftKey && event.key.startsWith("Arrow")) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable);

      if (event.key === "Escape") {
        if (typing) {
          target.blur();
          return;
        }
        if (pathname !== "/") {
          event.preventDefault();
          router.push("/");
        }
        return;
      }

      if (typing) return;

      if (
        pathname === "/" &&
        (event.key === "ArrowDown" || event.key === "ArrowUp")
      ) {
        // Only the discography rows a reader can see: the phone sleeve
        // strip is also an <ol> of links but is display:none on desktop,
        // and focusing a hidden link fails silently.
        const rows = Array.from(
          document.querySelectorAll<HTMLAnchorElement>("[data-ledger-row]"),
        ).filter((row) => row.getClientRects().length > 0);
        const current = rows.indexOf(
          document.activeElement as HTMLAnchorElement,
        );
        // Arrows on another control (a footer link, the play button) keep
        // their normal meaning; from the page itself or a landmark such as
        // the skip link's <main>, ↓ enters the list.
        if (
          current === -1 &&
          document.activeElement?.matches(
            "a[href], button, input, select, textarea, summary, [role=button], [role=link]",
          )
        ) {
          return;
        }
        const onScreen = rows.findIndex((row) => {
          const box = row.getBoundingClientRect();
          return box.top >= 0 && box.bottom <= window.innerHeight;
        });
        const next =
          current === -1
            ? event.key === "ArrowDown" && onScreen !== -1
              ? onScreen
              : -1
            : current + (event.key === "ArrowDown" ? 1 : -1);
        // Past either end of the list (or ↑ from outside it) the arrows
        // scroll the page as usual.
        if (next < 0 || next >= rows.length) return;
        event.preventDefault();
        rows[next]?.focus();
        return;
      }

      if (
        pathname.startsWith("/r/") &&
        (event.key === "ArrowLeft" || event.key === "ArrowRight")
      ) {
        const link = document.querySelector<HTMLAnchorElement>(
          event.key === "ArrowLeft"
            ? "[data-ledger-prev]"
            : "[data-ledger-next]",
        );
        if (link) {
          event.preventDefault();
          link.click();
        }
        return;
      }

      if (pathname === "/forum" && event.key === "/") {
        const search = document.getElementById("notes-search");
        if (search) {
          event.preventDefault();
          search.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pathname, router]);

  return null;
}
