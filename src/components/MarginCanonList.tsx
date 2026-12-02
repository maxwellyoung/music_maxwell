"use client";

import { useEffect, useState } from "react";
import { useLedgerPreview } from "~/components/LedgerPreviewContext";
import { usePointerIntent } from "~/hooks/usePointerIntent";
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
  const [hovered, itemPointer] = usePointerIntent();
  const [focused, setFocused] = useState<CanonMarginItem | null>(null);
  // An item without art under the pointer leaves the focused item's art up.
  const previewItem =
    items.find((item) => item.id === hovered && item.art) ?? focused;

  useEffect(() => {
    const art = previewItem?.art;
    setPreview(
      art && previewItem
        ? { key: previewItem.id, src: art.url, w: art.w, h: art.h }
        : null,
    );
  }, [previewItem, setPreview]);

  // Leaving the page (or new feed items) must not strand a cover over the tower.
  useEffect(() => () => setPreview(null), [setPreview]);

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
                    {...itemPointer(item.id)}
                    data-hovered={hovered === item.id ? "" : undefined}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) {
                        setFocused(item);
                      }
                    }}
                    onBlur={() => setFocused(null)}
                    className="text-(--ledger-secondary) transition data-hovered:text-(--ledger-ink) focus-visible:text-(--ledger-ink) focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-hidden"
                  >
                    {content}
                  </a>
                ) : (
                  <span
                    {...itemPointer(item.id)}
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
