import { useRef, useState } from "react";
import { BUSINESS, mailtoLink, whatsappLink } from "../data/business";
import { FITNESS_GOALS } from "../data/goals";
import { isValidEmail, isValidPhoneNumber } from "../lib/validation";
import { FORM_PLAN_OPTIONS } from "../data/plans";
import { usePlanSelection } from "../context/usePlanSelection";
import { InstagramIcon, MailIcon, WhatsAppIcon } from "./icons";

const WHERE = ["Full gym", "Home with weights or bands", "Home without equipment", "Hotel or travelling"];

interface FormState {
  name: string;
  wa: string;
  email: string;
  country: string;
  plan: string;
  goal: string;
  where: string;
  msg: string;
}

const INITIAL_STATE: FormState = {
  name: "",
  wa: "",
  email: "",
  country: "",
  plan: "",
  goal: FITNESS_GOALS[0],
  where: WHERE[0],
  msg: "",
};

function buildMessage(f: FormState): string {
  return `Hi Andre, I'd like to sign up with Fit Wit Weir.

Name: ${f.name}
WhatsApp: ${f.wa}
Email: ${f.email || "-"}
Country: ${f.country}
Plan: ${f.plan}
Goal: ${f.goal}
Training at: ${f.where}
Additional notes: ${f.msg || "-"}`;
}

export function SignupForm() {
  const { requestedPlan } = usePlanSelection();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [copyLabel, setCopyLabel] = useState("Copy message");
  // Briefly disables the WhatsApp link after a click so an impatient
  // double-tap (common while waiting for the OS to switch to WhatsApp)
  // can't open two WhatsApp tabs/sessions for the same message.
  const [whatsAppCooldown, setWhatsAppCooldown] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const waRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLInputElement>(null);
  const planRef = useRef<HTMLSelectElement>(null);

  // Sync an externally requested plan (from a pricing card CTA) into local
  // form state during render, React's documented pattern for adjusting state
  // from a changing external value without an extra effect-triggered render.
  const [syncedPlan, setSyncedPlan] = useState<string | null>(null);
  if (requestedPlan !== syncedPlan) {
    setSyncedPlan(requestedPlan);
    if (requestedPlan && FORM_PLAN_OPTIONS.includes(requestedPlan)) {
      setForm((prev) => ({ ...prev, plan: requestedPlan }));
    }
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const missingChecks: Array<{ ok: boolean; label: string; focus: () => void }> = [
      { ok: !!form.name.trim(), label: "your name", focus: () => nameRef.current?.focus() },
      { ok: !!form.wa.trim(), label: "your WhatsApp number", focus: () => waRef.current?.focus() },
      { ok: !!form.country.trim(), label: "your country", focus: () => countryRef.current?.focus() },
      { ok: !!form.plan.trim(), label: "a plan", focus: () => planRef.current?.focus() },
    ];
    const missing = missingChecks.filter((c) => !c.ok);

    if (missing.length) {
      setError(`Please add ${missing.map((c) => c.label).join(", ")}.`);
      setSentMessage(null);
      missing[0].focus();
      return;
    }

    // Format checks run only once every required field is actually present,
    // so "please fill this in" and "this doesn't look right" never conflict.
    if (!isValidPhoneNumber(form.wa)) {
      setError("That WhatsApp number doesn't look right — please include your country code, e.g. +1 555 123 4567.");
      setSentMessage(null);
      waRef.current?.focus();
      return;
    }

    if (form.email.trim() && !isValidEmail(form.email)) {
      setError("That email address doesn't look right — please fix it or leave it blank.");
      setSentMessage(null);
      emailRef.current?.focus();
      return;
    }

    setError("");
    setSentMessage(buildMessage(form));
  }

  function handleOpenWhatsApp(e: React.MouseEvent) {
    if (whatsAppCooldown) {
      e.preventDefault();
      return;
    }
    setWhatsAppCooldown(true);
    setTimeout(() => setWhatsAppCooldown(false), 2000);
  }

  async function handleCopy() {
    if (!sentMessage) return;
    try {
      await navigator.clipboard.writeText(sentMessage);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Select the text above to copy");
    }
  }

  return (
    <section className="band" id="start">
      <div className="wrap grid grid-cols-1 items-start gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div>
          <p className="kick">Get started</p>
          <h2>Sign up in 2 minutes</h2>
          <p className="lead mt-3.5">
            Fill this in and tap send. It opens WhatsApp with your details ready, so I can reply
            with your payment instructions and next steps.
          </p>
          <ul className="mt-5.5 grid list-none gap-3.5 p-0">
            <li className="flex items-center gap-3 text-[#C9D5DF]">
              <WhatsAppIcon />
              <span>
                WhatsApp:{" "}
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                  {BUSINESS.whatsappDisplay}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-3 text-[#C9D5DF]">
              <MailIcon />
              <span>
                Email: <a href={mailtoLink()}>{BUSINESS.email}</a>
              </span>
            </li>
            <li className="flex items-center gap-3 text-[#C9D5DF]">
              <InstagramIcon />
              <span>
                Instagram:{" "}
                <a href={BUSINESS.instagramUrl} target="_blank" rel="noopener noreferrer">
                  {BUSINESS.instagramHandle}
                </a>
              </span>
            </li>
          </ul>
        </div>

        <form
          className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-panel p-5 shadow-[0_20px_48px_-28px_rgba(0,0,0,0.6)] sm:grid-cols-2 sm:p-8"
          noValidate
          onSubmit={handleSubmit}
        >
          <Field label="Full name" required htmlFor="f-name">
            <input
              id="f-name"
              ref={nameRef}
              autoComplete="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="WhatsApp number" required htmlFor="f-wa">
            <input
              id="f-wa"
              ref={waRef}
              type="tel"
              autoComplete="tel"
              placeholder="+1 555 123 4567"
              value={form.wa}
              onChange={(e) => update("wa", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Email" htmlFor="f-email">
            <input
              id="f-email"
              ref={emailRef}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Country" required htmlFor="f-country">
            <input
              id="f-country"
              ref={countryRef}
              autoComplete="country-name"
              value={form.country}
              onChange={(e) => update("country", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Plan" required htmlFor="f-plan" full>
            <select
              id="f-plan"
              ref={planRef}
              value={form.plan}
              onChange={(e) => update("plan", e.target.value)}
              className={inputClass}
            >
              <option value="">Choose a plan</option>
              {FORM_PLAN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Main goal" htmlFor="f-goal">
            <select
              id="f-goal"
              value={form.goal}
              onChange={(e) => update("goal", e.target.value)}
              className={inputClass}
            >
              {FITNESS_GOALS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </Field>

          <Field label="Where will you train?" htmlFor="f-where">
            <select
              id="f-where"
              value={form.where}
              onChange={(e) => update("where", e.target.value)}
              className={inputClass}
            >
              {WHERE.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </Field>

          <Field
            label="Anything I should know? (injuries, schedule, training preferences, questions)"
            htmlFor="f-msg"
            full
          >
            <textarea
              id="f-msg"
              value={form.msg}
              onChange={(e) => update("msg", e.target.value)}
              className={`${inputClass} min-h-24 resize-y`}
            />
          </Field>

          <p className="col-span-full text-xs text-mute">
            <strong className="text-[#C9D5DF]">Privacy:</strong> everything in this form is used
            only to set up your coaching and is sent directly to Andre over WhatsApp when you tap
            send below — it isn't stored on this website or shared with anyone else. For the notes
            field, please only share what's needed to build your plan safely, such as a relevant
            injury.
          </p>

          <p className="col-span-full min-h-0 text-sm text-[#FF9B9B]" role="alert">
            {error}
          </p>

          <div className="col-span-full">
            <button type="submit" className="btn btn-pri w-full">
              Review and send on WhatsApp
            </button>
          </div>

          {sentMessage && (
            <div className="col-span-full flex flex-col gap-3 rounded-[14px] border-2 border-cyan bg-bg p-5">
              <h3>Review your message</h3>
              <p className="text-mute">
                This hasn't been sent yet. Check it over, then tap{" "}
                <strong className="text-ink">Open WhatsApp and send</strong> below — you'll still
                need to press <strong className="text-ink">Send</strong> inside WhatsApp to
                actually deliver it to Andre.
              </p>
              <pre className="whitespace-pre-wrap rounded-[10px] bg-panel-2 p-3 font-body text-sm leading-normal text-[#C9D5DF]">
                {sentMessage}
              </pre>
              <div className="flex flex-wrap gap-3">
                <a
                  className={`btn btn-pri ${whatsAppCooldown ? "opacity-60" : ""}`}
                  href={whatsappLink(sentMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={whatsAppCooldown}
                  onClick={handleOpenWhatsApp}
                >
                  {whatsAppCooldown ? "Opening WhatsApp…" : "Open WhatsApp and send"}
                </a>
                <button type="button" className="btn btn-sec" onClick={handleCopy}>
                  {copyLabel}
                </button>
              </div>
              <p className="text-sm text-mute">
                Spotted a mistake?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setSentMessage(null);
                    nameRef.current?.focus();
                  }}
                  className="font-semibold text-cyan underline"
                >
                  Edit my details
                </button>{" "}
                and send again.
              </p>
              <p className="text-sm text-mute">
                WhatsApp not opening? Copy the message and send it to {BUSINESS.whatsappDisplay},
                or email it to {BUSINESS.email}.
              </p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

const inputClass =
  "min-h-12 w-full rounded-[10px] border border-[#3A4A58] bg-bg px-3.5 py-3 font-body text-base text-ink transition-colors transition-shadow duration-150 focus:border-cyan focus:outline-none focus:ring-[3px] focus:ring-cyan/25";

function Field({
  label,
  htmlFor,
  required,
  full,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${full ? "col-span-full" : ""}`}>
      <label htmlFor={htmlFor} className="text-[15px] font-semibold">
        {label} {required && <b className="font-bold text-cyan">*</b>}
      </label>
      {children}
    </div>
  );
}
