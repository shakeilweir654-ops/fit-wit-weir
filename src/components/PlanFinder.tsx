import { useEffect, useRef, useState, type RefObject } from "react";
import { PLANS } from "../data/plans";
import {
  getRecommendation,
  QUIZ_QUESTIONS,
  WHY_BY_INDEX,
  WHY_WHEN_CAPPED_BY_INDEX,
  type QuizAnswers,
} from "../data/quiz";
import { CheckIcon } from "./icons";
import { PlanCtaLink } from "./PlanCtaLink";

const EMPTY_ANSWERS: QuizAnswers = { sup: null, hist: null, bud: null };
const TOTAL_STEPS = QUIZ_QUESTIONS.length; // 3 questions; step index TOTAL_STEPS is the result screen

export function PlanFinder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(EMPTY_ANSWERS);
  const focusTargetRef = useRef<HTMLHeadingElement>(null);

  const isResultStep = step === TOTAL_STEPS;
  const question = isResultStep ? null : QUIZ_QUESTIONS[step];
  const canProceed = question ? answers[question.name] !== null : false;
  const recommendation = getRecommendation(answers);

  // Move focus to the new step's heading whenever the visitor advances or
  // goes back, so screen reader and keyboard users get the step change
  // announced instead of silently losing their place. `preventScroll` stops
  // the browser's default focus-triggered scroll-into-view, which would
  // otherwise jump the viewport unexpectedly. The ref guard skips this on
  // first mount — nothing has happened yet, so there's no step change to
  // announce, and focusing the quiz before the visitor has scrolled to it
  // would yank the page away from the hero section on every page load.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    focusTargetRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Each question's own options are already typed to its answer field in
  // QUIZ_QUESTIONS (see data/quiz.ts), so this is guaranteed to be a valid
  // value for `name` by construction, even though TypeScript can't prove
  // that correlation through the union of question configs at this call site.
  function selectAnswer(name: keyof QuizAnswers, value: string) {
    setAnswers((prev) => ({ ...prev, [name]: value }) as QuizAnswers);
  }

  function goNext() {
    if (!canProceed) return;
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function startOver() {
    setAnswers(EMPTY_ANSWERS);
    setStep(0);
  }

  return (
    <section className="finder divider-y band bg-panel" id="finder">
      <div className="wrap">
        <p className="kick">Not sure where to start?</p>
        <h2>Find your plan in 3 questions</h2>

        <div className="mx-auto mt-8 max-w-[640px]">
          <ProgressBar step={step} total={TOTAL_STEPS} />

          {!isResultStep && question && (
            <div className="mt-6">
              <h3
                ref={focusTargetRef}
                tabIndex={-1}
                className="text-2xl font-bold outline-none"
              >
                {question.legend}
              </h3>
              <div className="mt-5 flex flex-col gap-3">
                {question.options.map((opt) => {
                  const checked = answers[question.name] === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl border px-5 font-medium transition-all duration-150 ${
                        checked
                          ? "border-cyan bg-cyan/10 font-bold text-ink shadow-[0_4px_14px_-4px_rgba(20,200,232,0.35)]"
                          : "border-[#3A4A58] text-[#DCE5EC] hover:border-cyan-2 hover:text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                          checked ? "border-cyan bg-cyan" : "border-[#3A4A58]"
                        }`}
                      >
                        {checked && <span className="h-2 w-2 rounded-full bg-dark" />}
                      </span>
                      <input
                        type="radio"
                        name={question.name}
                        value={opt.value}
                        checked={checked}
                        onChange={() => selectAnswer(question.name, opt.value)}
                        className="absolute h-px w-px opacity-0"
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={step === 0}
                  className="btn btn-sec disabled:opacity-0"
                >
                  Back
                </button>
                <button type="button" onClick={goNext} disabled={!canProceed} className="btn btn-pri">
                  {step === TOTAL_STEPS - 1 ? "See my plan" : "Next"}
                </button>
              </div>
            </div>
          )}

          {isResultStep && recommendation && (
            <ResultCard
              recommendation={recommendation}
              answers={answers}
              headingRef={focusTargetRef}
              onBack={goBack}
              onStartOver={startOver}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  const isResult = step === total;
  const current = Math.min(step + 1, total);

  return (
    <div aria-hidden={false} role="group" aria-label="Plan finder progress">
      <div className="text-sm font-semibold text-mute">
        <span>{isResult ? "Your recommendation" : `Question ${current} of ${total}`}</span>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i < current ? "bg-cyan" : "bg-[#223140]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function ResultCard({
  recommendation,
  answers,
  headingRef,
  onBack,
  onStartOver,
}: {
  recommendation: NonNullable<ReturnType<typeof getRecommendation>>;
  answers: QuizAnswers;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onStartOver: () => void;
}) {
  const plan = PLANS.find((p) => p.id === recommendation.planId)!;
  const idealPlan = PLANS.find((p) => p.id === recommendation.idealPlanId)!;
  const budgetLabel = BUDGET_DISPLAY[answers.bud!];

  return (
    <div
      className="mt-6 rounded-2xl border-2 border-cyan bg-bg p-7 shadow-[0_24px_48px_-20px_rgba(20,200,232,0.35)]"
      aria-live="polite"
    >
      <h3 ref={headingRef} tabIndex={-1} className="kick m-0 outline-none">
        Your best fit
      </h3>
      <p className="font-display text-[34px] leading-[1.05] uppercase sm:text-[46px]">{plan.name}</p>
      <p className="text-xl font-bold text-cyan">
        {plan.amount} {plan.period}
      </p>
      <p className="mt-2.5 text-mute">
        {recommendation.cappedByBudget
          ? WHY_WHEN_CAPPED_BY_INDEX[recommendation.ladderIndex]
          : WHY_BY_INDEX[recommendation.ladderIndex]}
      </p>

      <ul className="my-4 grid gap-2.5 p-0 text-[#DCE5EC]">
        {plan.items.map((item) => (
          <li key={item} className="grid grid-cols-[20px_1fr] gap-2.5">
            <span className="mt-1">
              <CheckIcon />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <PlanCtaLink plan={plan.formLabel} className="btn btn-pri w-full sm:w-auto">
        Sign up for {plan.name}
      </PlanCtaLink>

      {recommendation.cappedByBudget && (
        <p className="mt-4 rounded-[10px] bg-panel-2 px-3.5 py-3 text-sm text-mute">
          Based on how much support you want, <strong className="text-ink">{idealPlan.name}</strong>{" "}
          ({idealPlan.amount} {idealPlan.period}) would give you the most support — but that's above
          the {budgetLabel} budget you chose. {plan.name} is the best match within your budget.
          Want to see what the extra support looks like?{" "}
          <PlanCtaLink plan={idealPlan.formLabel} className="font-semibold underline">
            Check out {idealPlan.name}
          </PlanCtaLink>
          .
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <button type="button" onClick={onBack} className="font-semibold text-mute underline hover:text-ink">
          Change my last answer
        </button>
        <button type="button" onClick={onStartOver} className="font-semibold text-mute underline hover:text-ink">
          Start over
        </button>
      </div>
    </div>
  );
}

const BUDGET_DISPLAY: Record<NonNullable<QuizAnswers["bud"]>, string> = {
  low: "Under US$40",
  mid: "Around US$150",
  high: "US$200",
};
