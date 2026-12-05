import { Dumbbell, Utensils } from "lucide-react";
import Forge, { type ForgeProject } from "./ui/forge-hardware-hero";
import { PLANS } from "../data/plans";

// Mirrors the real plans from src/data/plans.ts, so the hero's tabs never drift from pricing
const PROJECT_META: Record<string, { icon: ForgeProject["icon"]; title: [string, string, string] }> = {
  "meal-only": { icon: Utensils, title: ["Meal plans,", "built around", "food you love."] },
  "program-only": { icon: Dumbbell, title: ["A plan built", "just for you.", "One time."] },
  "lock-in-coaching": { icon: Dumbbell, title: ["Live training,", "three times", "a week."] },
  "vip-online-training": { icon: Dumbbell, title: ["Train live,", "four times", "a week."] },
};

const PROJECTS: ForgeProject[] = PLANS.map((plan) => ({
  id: plan.id,
  label: plan.name,
  icon: PROJECT_META[plan.id].icon,
  tools: [],
  title: PROJECT_META[plan.id].title,
}));

const TRUST = ["Plans from US$25", "Gym, home or no equipment", "Your plan within 48 hours"];

export function ForgeHero() {
  return (
    <div id="home">
      <Forge
        hideNav
        brand={{ name: "Fit Wit Weir", href: "#home" }}
        copy={{
          eyebrow: "Now enrolling — start anytime, from anywhere",
          subtext:
            "Custom programs, meal plans built around food you enjoy, weekly check-ins and live 1-on-1 training over WhatsApp. Wherever you live, I'll help you stay locked in.",
          primary: { label: "Find my plan", href: "#finder" },
          secondary: { label: "See prices", href: "#plans" },
          picker: "Choose your plan",
          hint: "",
          trust: TRUST,
        }}
        projects={PROJECTS}
        defaultProject="lock-in-coaching"
        theme={{
          page: "#0a0f14",
          card: "#111a22",
          ink: "#f3f7fa",
          grey: "#a9b8c4",
          accent: "#14c8e8",
          accentDeep: "#1565c0",
          onAccent: "#04121a",
          line: "#223140",
        }}
        shader={{
          base: [0.039, 0.059, 0.078],
          light: [0.2, 0.78, 0.91],
        }}
      />
    </div>
  );
}
