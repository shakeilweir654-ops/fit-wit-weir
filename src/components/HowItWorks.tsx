const STEPS = [
  {
    title: "Pick your plan",
    body: "Use the plan finder or choose straight from the prices above.",
  },
  {
    title: "Send your details",
    body: "Fill in the short sign-up form below. It opens WhatsApp so you can send it to me in one tap.",
  },
  {
    title: "Pay and get your plan",
    body: "I send you the right payment instructions. Your custom program and meal plan arrive within 48 hours.",
  },
  {
    title: "Train and check in",
    body: "Follow the plan and check in with me every week. On Coaching and VIP, we also train together live.",
  },
];

export function HowItWorks() {
  return (
    <section className="divider-y band bg-panel" id="how">
      <div className="wrap">
        <p className="kick">How it works</p>
        <h2>Locked in within 48 hours</h2>
        <ol className="mt-9 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 md:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t-[3px] border-cyan pt-4.5">
              <span className="font-display mb-2.5 block text-[40px] leading-none text-cyan">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p className="mt-1.5 text-mute">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
