import expectCoaching from "../assets/expect-coaching.webp";
import { CheckIcon } from "./icons";

const EXPECTATIONS = [
  {
    title: "Individualized programs",
    body: "Every program is built from scratch around your goals, schedule and equipment — not a template everyone gets.",
  },
  {
    title: "Practical nutrition guidance",
    body: "Meal plans built around food you actually enjoy, so it's a plan you can realistically stick to.",
  },
  {
    title: "Consistent accountability",
    body: "Weekly check-ins keep you on track, with live training sessions built into Coaching and VIP.",
  },
  {
    title: "Direct communication",
    body: "You message Andre directly on WhatsApp — no account managers, no support tickets.",
  },
  {
    title: "Built around your equipment",
    body: "Full gym, home equipment or nothing at all: your program is built around what you actually have access to.",
  },
  {
    title: "Coaching that fits your schedule",
    body: "Check-ins and live sessions are scheduled around your life, not the other way around.",
  },
];

export function WhatToExpect() {
  return (
    <section className="band pt-0">
      <div className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div className="overflow-hidden rounded-2xl border border-line">
          <img
            src={expectCoaching}
            alt="A Fit Wit Weir client being coached through a lift"
            width={1800}
            height={1159}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover sm:aspect-[16/10] lg:aspect-[4/5]"
          />
        </div>

        <div>
          <p className="kick">What to expect</p>
          <h2>Working together</h2>
          <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
            {EXPECTATIONS.map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="mt-1 shrink-0">
                  <CheckIcon />
                </span>
                <div>
                  <h3 className="text-lg">{item.title}</h3>
                  <p className="mt-1 text-mute">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
