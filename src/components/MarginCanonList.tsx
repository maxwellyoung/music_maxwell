"use client";

import { useEffect, useState } from "react";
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

  // Same rule as the discography: the pointer's item first, then the
  // keyboard's; a mouse click's focus holds nothing.
  const [hovered, setHovered] = useState<CanonMarginItem | null>(null);
  const [focused, setFocused] = useState<CanonMarginItem | null>(null);
  const previewItem = hovered ?? focused;

  useEffect(() => {
    const art = previewItem?.art;
    setPreview(
      art && previewItem
        ? { key: previewItem.id, src: art.url, w: art.w, h: art.h }
        : null,
    );
  }, [previewItem, setPreview]);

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
                    onMouseEnter={() => setHovered(item)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) {
                        setFocused(item);
                        setHovered(null);
                      }
                    }}
                    onBlur={() => setFocused(null)}
                    className="text-(--ledger-secondary) transition hover:text-(--ledger-ink) focus-visible:text-(--ledger-ink) focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-hidden"
                  >
                    {content}
                  </a>
                ) : (
                  <span
                    onMouseEnter={() => setHovered(item)}
                    onMouseLeave={() => setHovered(null)}
                    className="text-(--ledger-secondary)"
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
