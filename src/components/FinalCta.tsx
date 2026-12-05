export function FinalCta() {
  return (
    <section>
      <div className="wrap">
        <div
          className="flex flex-wrap items-center justify-between gap-6 rounded-2xl p-8 shadow-[0_24px_56px_-24px_rgba(21,101,192,0.55)] sm:p-12 md:p-16"
          style={{ backgroundImage: "linear-gradient(120deg, #0E8FB8, #1565C0)" }}
        >
          <div>
            <h2>Ready to lock in?</h2>
            <p className="mt-2.5 max-w-[560px] text-lg">
              Coaching is open to anyone, anytime. Sign up today and get your custom plan within
              48 hours.
            </p>
          </div>
          <a className="btn btn-white" href="#start">
            Get started
          </a>
        </div>
      </div>
    </section>
  );
}
