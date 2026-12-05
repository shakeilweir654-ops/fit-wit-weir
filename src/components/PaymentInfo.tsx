import {
  AFTER_SIGNUP_NOTE,
  INTERNATIONAL_PAYMENT_NOTE,
  JAMAICA_PAYMENT_NOTE,
  PREPAY_SAVINGS,
} from "../data/payment";

export function PaymentInfo() {
  return (
    <section className="band pt-0">
      <div className="wrap">
        <h3 className="text-[22px]">Payment details</h3>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-panel p-6">
            <p className="kick m-0">Jamaica</p>
            <p className="mt-1 text-[#DCE5EC]">{JAMAICA_PAYMENT_NOTE}</p>
          </div>
          <div className="rounded-2xl border border-line bg-panel p-6">
            <p className="kick m-0">International</p>
            <p className="mt-1 text-[#DCE5EC]">{INTERNATIONAL_PAYMENT_NOTE}</p>
          </div>
        </div>

        <p className="mt-4 text-sm text-mute">{AFTER_SIGNUP_NOTE}</p>

        <div className="mt-6 rounded-2xl border border-cyan/30 bg-cyan/5 p-6">
          <p className="kick m-0">Save by paying 3 months upfront</p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PREPAY_SAVINGS.map((p) => (
              <div key={p.planName} className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-ink">{p.planName}</span>
                <span className="text-right text-sm text-[#DCE5EC]">
                  <span className="text-mute line-through">US${p.fullPriceUSD}</span>{" "}
                  <strong className="text-cyan">US${p.upfrontUSD}</strong>
                  <span className="block text-mute">
                    save US${p.savingsUSD} ({p.savingsPercent}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
