"use client";

import { createContext, useContext } from "react";

export interface LedgerExternalPreview {
  key: string;
  src: string;
  w: number;
  h: number;
}

const LedgerPreviewContext = createContext<
  (preview: LedgerExternalPreview | null) => void
>(() => undefined);

export const LedgerPreviewProvider = LedgerPreviewContext.Provider;

export function useLedgerPreview() {
  return useContext(LedgerPreviewContext);
}
