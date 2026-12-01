"use client";

import { useLedgerPreview } from "~/components/LedgerPreviewContext";
import type { CanonMarginItem } from "~/lib/canonFeed";

export default function MarginCanonList({
  items,
  hasCurrent,
}: {
  items: CanonMarginItem[];
  hasCurrent: boolean;
}) {
  const setPreview = useLedgerPreview();

  const showArt = (item: CanonMarginItem) => {
    if (!item.art) return;
    setPreview({
      key: item.id,
      src: item.art.url,
      w: item.art.w,
      h: item.art.h,
    });
  };

  const clearArt = () => setPreview(null);

  return (
    <section
      className="mt-14 max-w-2xl"
      aria-label={hasCurrent ? "Currently into" : "From the catalog"}
    >
      <p className="text-sm text-(--ledger-secondary)">
        {hasCurrent ? "currently into —" : "from the catalog —"}
      </p>
      <ul className="mt-2 space-y-1">
        {items.map((item) => {
          const content = (
            <>
              {item.title}
              {item.creator && (
                <span className="text-(--ledger-secondary)">
                  {" "}
                  — {item.creator}
                </span>
              )}
            </>
          );

          return (
            <li
              key={item.id}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-x-4 text-sm leading-relaxed"
            >
              <span className="text-xs text-(--ledger-secondary)">
                {item.verb}
              </span>
              <span className="min-w-0">
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => showArt(item)}
                    onMouseLeave={clearArt}
                    onFocus={() => showArt(item)}
                    onBlur={clearArt}
                    className="text-[rgb(var(--ledger-ink-rgb)/0.70)] transition hover:text-(--ledger-ink) focus-visible:text-(--ledger-ink) focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-hidden"
                  >
                    {content}
                  </a>
                ) : (
                  <span
                    onMouseEnter={() => showArt(item)}
                    onMouseLeave={clearArt}
                    className="text-[rgb(var(--ledger-ink-rgb)/0.70)]"
                  >
                    {content}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
