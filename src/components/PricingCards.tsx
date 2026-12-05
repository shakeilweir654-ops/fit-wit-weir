import { PREPAY_SAVINGS } from "../data/payment";
import { PLANS } from "../data/plans";
import { CheckIcon } from "./icons";
import { PlanCtaLink } from "./PlanCtaLink";

const RECOMMENDED_PLAN = PLANS.find((p) => p.popular)!;

export function PricingCards() {
  return (
    <section className="band" id="plans">
      <div className="wrap">
        <p className="kick">Plans and prices</p>
        <h2>Pick how locked in you want to be</h2>

        <div className="my-7 flex flex-wrap items-center justify-between gap-3.5 rounded-2xl bg-gradient-to-r from-blue to-[#0E8FB8] px-6 py-4.5 shadow-[0_16px_36px_-20px_rgba(21,101,192,0.6)]">
          <p>
            Every plan is built custom around you — sign up anytime, and what you order arrives
            within 48 hours.
          </p>
          <PlanCtaLink plan={RECOMMENDED_PLAN.formLabel} className="btn btn-white">
            Get started
          </PlanCtaLink>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {PLANS.map((plan) => {
            const prepay = PREPAY_SAVINGS.find((p) => p.planName === plan.name);
            return (
              <article
                key={plan.id}
                className={`relative flex flex-col gap-4 overflow-hidden rounded-2xl border bg-panel p-7 transition-all duration-200 ease-out hover:-translate-y-1 ${
                  plan.popular
                    ? "border-cyan/60 shadow-[0_28px_56px_-20px_rgba(20,200,232,0.4)] hover:shadow-[0_32px_64px_-16px_rgba(20,200,232,0.5)] lg:-my-3"
                    : "border-line shadow-[0_12px_28px_-16px_rgba(0,0,0,0.55)] hover:border-[#3A4A58] hover:shadow-[0_18px_36px_-16px_rgba(0,0,0,0.6)]"
                }`}
              >
                {plan.popular && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan to-blue"
                  />
                )}
                <div>
                  {/* Always reserve the badge row's height, even when this
                      plan has none, so the three headings stay aligned. */}
                  <span
                    className={`mb-3 inline-block rounded-full px-3 py-[5px] text-xs font-extrabold tracking-wide ${
                      plan.badge
                        ? plan.popular
                          ? "bg-cyan text-dark"
                          : "border border-cyan/50 bg-transparent text-cyan"
                        : "invisible"
                    }`}
                  >
                    {plan.badge ?? "placeholder"}
                  </span>
                  <h3 className="text-[22px]">{plan.name}</h3>
                  <p className="mt-1 text-mute">{plan.blurb}</p>
                </div>
                <p>
                  <span className={`font-display text-[50px] leading-none ${plan.popular ? "text-cyan" : ""}`}>
                    {plan.amount}
                  </span>{" "}
                  <span className="whitespace-nowrap text-sm text-mute">{plan.period}</span>
                </p>
                <ul className="grid flex-grow gap-2.5 p-0 text-[#DCE5EC]">
                  {plan.items.map((item) => (
                    <li key={item} className="grid grid-cols-[20px_1fr] gap-2.5">
                      <span className="mt-1">
                        <CheckIcon />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="rounded-[10px] bg-panel-2 px-3 py-2.5 text-sm text-mute">{plan.note}</p>
                {prepay && (
                  <p className="rounded-[10px] border border-cyan/30 bg-cyan/5 px-3 py-2.5 text-sm text-ink">
                    Pay {prepay.months} months upfront:{" "}
                    <strong>US${prepay.upfrontUSD}</strong> — save US${prepay.savingsUSD} (
                    {prepay.savingsPercent}%)
                  </p>
                )}
                <PlanCtaLink plan={plan.formLabel} className={`btn ${plan.popular ? "btn-pri" : "btn-sec"}`}>
                  {plan.cta}
                </PlanCtaLink>
              </article>
            );
          })}
        </div>

        <p className="mt-4.5 text-sm text-mute">
          All prices in US dollars. International clients pay through PayPal; clients in Jamaica
          can pay in JMD or USD.
        </p>
      </div>
    </section>
  );
}
