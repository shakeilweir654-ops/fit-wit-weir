import type { ReactNode } from "react";
import { usePlanSelection } from "../context/usePlanSelection";

interface PlanCtaLinkProps {
  plan: string;
  className?: string;
  children: ReactNode;
}

/** A link to the signup form that also preselects a plan in its dropdown. */
export function PlanCtaLink({ plan, className, children }: PlanCtaLinkProps) {
  const { requestPlan } = usePlanSelection();

  return (
    <a href="#start" className={className} onClick={() => requestPlan(plan)}>
      {children}
    </a>
  );
}
