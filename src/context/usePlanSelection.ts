import { useContext } from "react";
import { PlanSelectionContext } from "./PlanSelectionContext";

export function usePlanSelection() {
  const ctx = useContext(PlanSelectionContext);
  if (!ctx) throw new Error("usePlanSelection must be used within PlanSelectionProvider");
  return ctx;
}
