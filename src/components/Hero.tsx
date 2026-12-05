import coach from "../assets/coach.webp";
import { CheckIcon } from "./icons";

const TICKS = ["Plans from US$60", "Gym, home or no equipment", "Your plan within 48 hours"];

export function Hero() {
  return (
    <section className="hero relative overflow-hidden" id="home">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[10%] -top-[20%] h-[480px] w-[480px] rounded-full opacity-40 blur-3xl"
        style={{ backgroundImage: "radial-gradient(circle, rgba(20,200,232,0.16), transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[15%] bottom-[-15%] h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
        style={{ backgroundImage: "radial-gradient(circle, rgba(21,101,192,0.22), transparent 70%)" }}
      />

      <div className="wrap relative grid grid-cols-1 items-center gap-8 pb-12 pt-10 sm:pb-16 sm:pt-16 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:pb-24 md:pt-20">
        <div className="order-2 md:order-1">
          <span className="mb-5 inline-block rounded-full border border-cyan px-3.5 py-[7px] text-sm font-bold text-cyan">
            Now enrolling — start anytime, from anywhere
          </span>
          <h1 className="text-[46px] leading-[1.05] sm:text-[62px] md:text-[72px] lg:text-[88px]">
            Train with me online. <span className="text-cyan">From anywhere.</span>
          </h1>
          <p className="lead mt-[22px] mb-7">
            Custom programs, meal plans built around food you enjoy, weekly check-ins and live
            1-on-1 training over WhatsApp. Wherever you live, I&apos;ll help you stay locked in.
          </p>
          <div className="flex flex-wrap gap-3">
            <a className="btn btn-pri" href="#finder">
              Find my plan
            </a>
            <a className="btn btn-sec" href="#plans">
              See prices
            </a>
          </div>
          <ul className="mt-[26px] flex flex-wrap gap-x-[22px] gap-y-2.5 p-0 text-[15px] text-[#C9D5DF]">
            {TICKS.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckIcon />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="order-1 relative mx-auto aspect-square w-[min(300px,80%)] md:order-2 md:w-[min(440px,100%)]">
          <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full">
            <path
              d="M50 3 A47 47 0 1 0 97 50"
              fill="none"
              stroke="#14C8E8"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M88 22 A44 44 0 0 1 94 50"
              fill="none"
              stroke="#1565C0"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <img
            src={coach}
            alt="Andre Weir, personal trainer and founder of Fit Wit Weir"
            width={380}
            height={380}
            loading="eager"
            fetchPriority="high"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-[7%] h-[86%] w-[86%] rounded-full object-cover shadow-[0_20px_60px_-15px_rgba(20,200,232,0.35)]"
          />
        </div>
      </div>
    </section>
  );
}
