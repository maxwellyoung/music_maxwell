"use client";

import { useEffect, useState } from "react";

const KEYBOARD_NAVIGATION = new Set(["Tab", "ArrowDown", "ArrowUp"]);

// Which item the mouse is deliberately on, for ledger cover previews.
// Only real mouse movement claims an item: entry caused by a scroll under a
// resting pointer carries no movement, and touch never claims. Any keyboard
// navigation key gives the preview back to the keyboard until the mouse
// moves again, so a parked pointer never outranks focus.
export function usePointerIntent() {
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (hovered === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (KEYBOARD_NAVIGATION.has(event.key)) setHovered(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hovered]);

  const pointerProps = (id: string) => ({
    onPointerMove: (event: React.PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (event.movementX === 0 && event.movementY === 0) return;
      setHovered((current) => (current === id ? current : id));
    },
    onMouseLeave: () =>
      setHovered((current) => (current === id ? null : current)),
  });

  return [hovered, pointerProps] as const;
}
