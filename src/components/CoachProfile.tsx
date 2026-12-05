import coach from "../assets/coach.webp";
import { BUSINESS, whatsappLink } from "../data/business";
import { FITNESS_GOALS } from "../data/goals";
import { LocationIcon } from "./icons";

export function CoachProfile() {
  return (
    <section className="divider-y band bg-panel">
      <div className="wrap grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,340px)_1fr] md:gap-16">
        <div className="relative mx-auto w-[240px] md:w-full">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-full blur-2xl"
            style={{ background: "radial-gradient(circle, rgba(20,200,232,0.35), transparent 70%)" }}
          />
          <img
            src={coach}
            alt="Andre Weir, Fit Wit Weir personal trainer and online fitness coach"
            width={520}
            height={520}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="mx-auto block w-full rounded-full border-[3px] border-cyan shadow-[0_24px_60px_-16px_rgba(20,200,232,0.45)]"
          />
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cyan px-3.5 py-[6px] text-xs font-extrabold tracking-wide text-dark">
            YOUR COACH
          </span>
        </div>
        <div>
          <p className="kick">Your coach</p>
          <h2>Andre Weir</h2>
          <p className="mt-2 flex items-center gap-2 text-[#C9D5DF]">
            <LocationIcon />
            {BUSINESS.location}
          </p>

          <p className="mt-4 max-w-[680px] text-[17px] text-[#C9D5DF]">
            I&apos;m a personal trainer based in Kingston, Jamaica, and the coach behind Fit Wit
            Weir. I train clients in person and online, and I build every workout and meal plan
            from scratch around the person in front of me: your goals, your schedule, your
            equipment and the food you enjoy.
          </p>

          <p className="mt-4 max-w-[680px] border-l-2 border-cyan py-1 pl-4 text-[17px] italic text-[#C9D5DF]">
            Whether you want to lose weight, build muscle or grow your glutes, my job is to keep
            you consistent until you see it in the mirror.
          </p>

          <p className="mt-6 text-sm font-semibold text-mute">Coaching focus</p>
          <ul className="mt-2.5 flex flex-wrap gap-2 p-0">
            {FITNESS_GOALS.map((goal) => (
              <li
                key={goal}
                className="rounded-full border border-[#3A4A58] px-3.5 py-1.5 text-sm text-[#DCE5EC]"
              >
                {goal}
              </li>
            ))}
          </ul>

          <a
            href={whatsappLink("Hi Andre, I'd like to ask about coaching with you.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sec mt-6"
          >
            Message Andre on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
