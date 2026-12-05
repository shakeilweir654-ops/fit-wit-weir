import { CHALLENGE, getChallengeStartDateLabel } from "../data/challenge";
import { CHALLENGE_PLAN_LABEL } from "../data/plans";
import { CheckIcon } from "./icons";
import challengeGroup from "../assets/challenge-group.webp";
import { PlanCtaLink } from "./PlanCtaLink";

export function Challenge() {
  return (
    <section className="relative overflow-hidden" id="challenge">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundImage: "linear-gradient(160deg, #04121A 0%, #0A2234 55%, #04121A 100%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 15%, rgba(20,200,232,.2), transparent 45%), radial-gradient(circle at 88% 85%, rgba(21,101,192,.3), transparent 50%)",
        }}
      />

      <div className="wrap band relative">
        <div className="mx-auto max-w-[760px] text-center">
          <span className="inline-block rounded-full border border-cyan px-3.5 py-[7px] text-sm font-bold text-cyan">
            {CHALLENGE.durationWeeks}-week group challenge
          </span>
          <h2 className="mt-4">{CHALLENGE.name}</h2>
          <p className="lead mx-auto mt-4">
            Eight weeks, one focus: show up, follow the plan and don&apos;t stop. You train on a
            structured program, eat with simple nutrition guidance, hit a weekly target, and check
            in with a private WhatsApp group that keeps everyone honest — including you.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 md:grid-cols-[240px_1fr_260px] md:gap-10">
          <div className="relative mx-auto w-[200px] md:mx-0 md:w-full">
            <div className="aspect-square w-full overflow-hidden rounded-2xl border-2 border-cyan shadow-[0_20px_48px_-16px_rgba(20,200,232,0.4)]">
              <img
                src={challengeGroup}
                alt="Group training session, part of the Fit Wit Weir Lock In Challenge"
                width={1800}
                height={1200}
                loading="lazy"
                className="size-full object-cover"
              />
            </div>
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cyan px-3 py-[5px] text-xs font-extrabold tracking-wide text-dark">
              GROUP CHALLENGE
            </span>
          </div>

          <div className="rounded-2xl border border-line bg-panel/60 p-6 backdrop-blur-sm sm:p-8">
            <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {CHALLENGE.includes.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[#DCE5EC]">
                  <span className="mt-1">
                    <CheckIcon />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm font-semibold text-cyan">{getChallengeStartDateLabel()}</p>
          </div>

          <div className="flex flex-col items-center gap-3 rounded-2xl border border-cyan/30 bg-cyan/5 p-6 text-center md:items-center">
            <span className="font-display text-[56px] leading-none text-cyan">
              US${CHALLENGE.priceUSD}
            </span>
            <p className="text-sm text-mute">One payment for all {CHALLENGE.durationWeeks} weeks</p>
            <PlanCtaLink plan={CHALLENGE_PLAN_LABEL} className="btn btn-pri w-full">
              Join the Challenge
            </PlanCtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
