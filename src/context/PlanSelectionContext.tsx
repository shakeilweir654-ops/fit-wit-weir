import { createContext, useState, type ReactNode } from "react";

interface PlanSelectionContextValue {
  requestedPlan: string | null;
  requestPlan: (label: string) => void;
}

export const PlanSelectionContext = createContext<PlanSelectionContextValue | null>(null);

export function PlanSelectionProvider({ children }: { children: ReactNode }) {
  const [requestedPlan, setRequestedPlan] = useState<string | null>(null);

  return (
    <PlanSelectionContext.Provider value={{ requestedPlan, requestPlan: setRequestedPlan }}>
      {children}
    </PlanSelectionContext.Provider>
  );
}
