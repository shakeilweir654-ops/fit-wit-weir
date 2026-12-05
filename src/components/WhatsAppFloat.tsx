import { whatsappLink } from "../data/business";
import { WhatsAppGlyph } from "./icons";

export function WhatsAppFloat() {
  return (
    <a
      className="fixed bottom-4 right-4 z-30 grid h-[58px] w-[58px] place-items-center rounded-full bg-[#25D366] shadow-[0_8px_24px_rgba(0,0,0,.4)] transition-transform duration-150 hover:scale-110 hover:shadow-[0_10px_28px_rgba(0,0,0,.5)]"
      href={whatsappLink("Hi Andre, I'm interested in coaching")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message Fit Wit Weir on WhatsApp"
    >
      <WhatsAppGlyph />
    </a>
  );
}
