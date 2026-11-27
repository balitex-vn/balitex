"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type OrgSelectionContextValue = {
  selectedUnitId: string | null;
  setSelectedUnitId: (id: string | null) => void;
  prefillParentId: string | null;
  setPrefillParentId: (id: string | null) => void;
};

const OrgSelectionContext = createContext<OrgSelectionContextValue | null>(null);

export function OrgSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [prefillParentId, setPrefillParentId] = useState<string | null>(null);
  const value = useMemo(
    () => ({ selectedUnitId, setSelectedUnitId, prefillParentId, setPrefillParentId }),
    [selectedUnitId, prefillParentId],
  );
  return <OrgSelectionContext.Provider value={value}>{children}</OrgSelectionContext.Provider>;
}

export function useOrgSelection() {
  const ctx = useContext(OrgSelectionContext);
  if (!ctx) throw new Error("useOrgSelection must be used within OrgSelectionProvider");
  return ctx;
}