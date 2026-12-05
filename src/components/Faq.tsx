import { FAQ_ITEMS } from "../data/faq";

export function Faq() {
  return (
    <section className="band pt-0" id="faq">
      <div className="wrap max-w-[860px]">
        <p className="kick">FAQ</p>
        <h2 className="mb-6">Questions, answered</h2>
        {FAQ_ITEMS.map((item, i) => (
          <details
            key={item.question}
            className={`group border-t border-line ${i === FAQ_ITEMS.length - 1 ? "border-b" : ""}`}
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold transition-colors hover:text-cyan [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="relative h-5 w-5 shrink-0 before:absolute before:inset-0 before:m-auto before:h-[2px] before:w-4 before:rounded-full before:bg-cyan after:absolute after:inset-0 after:m-auto after:h-[2px] after:w-4 after:rotate-90 after:rounded-full after:bg-cyan after:transition-transform after:duration-200 group-open:after:rotate-0"
              />
            </summary>
            <p className="max-w-[720px] pb-5 text-mute group-open:animate-menu-in">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
