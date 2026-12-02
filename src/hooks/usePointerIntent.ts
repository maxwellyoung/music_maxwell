"use client";

import { useEffect, useRef, useState } from "react";

const KEYBOARD_NAVIGATION = new Set(["Tab", "ArrowDown", "ArrowUp"]);

// Which item the mouse is deliberately on, for ledger cover previews.
// Only a pointer that has actually moved claims an item: a scroll under a
// resting pointer sends events at the same client position, and touch never
// claims. Any keyboard navigation key, or leaving the window, gives the
// preview back until the pointer moves again, so a parked pointer never
// outranks focus.
export function usePointerIntent() {
  const [hovered, setHovered] = useState<string | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (hovered === null) return;
    const release = () => setHovered(null);
    const onKey = (event: KeyboardEvent) => {
      if (KEYBOARD_NAVIGATION.has(event.key)) release();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", release);
    };
  }, [hovered]);

  const pointerProps = (id: string) => ({
    onPointerMove: (event: React.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const previous = last.current;
      last.current = { x: event.clientX, y: event.clientY };
      if (
        !previous ||
        (previous.x === event.clientX && previous.y === event.clientY)
      ) {
        return;
      }
      setHovered((current) => (current === id ? current : id));
    },
    onMouseLeave: () =>
      setHovered((current) => (current === id ? null : current)),
  });

  return [hovered, pointerProps] as const;
}
