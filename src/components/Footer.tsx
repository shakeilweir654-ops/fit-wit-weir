import logo from "../assets/logo.webp";
import { BUSINESS, whatsappLink } from "../data/business";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="divider-top mt-14 sm:mt-24">
      <div className="wrap flex flex-wrap items-center justify-between gap-5 py-8 text-[15px] text-mute">
        <img
          src={logo}
          alt="Fit Wit Weir logo"
          width={62}
          height={56}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="block h-14 w-auto"
        />
        <nav aria-label="Footer" className="flex flex-wrap gap-4.5">
          <a href="#plans" className="text-[#C9D5DF] no-underline">
            Plans
          </a>
          <a href="#challenge" className="text-[#C9D5DF] no-underline">
            Challenge
          </a>
          <a href="#start" className="text-[#C9D5DF] no-underline">
            Sign up
          </a>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#C9D5DF] no-underline"
          >
            WhatsApp {BUSINESS.whatsappDisplay}
          </a>
          <a
            href={BUSINESS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#C9D5DF] no-underline"
          >
            {BUSINESS.instagramHandle}
          </a>
        </nav>
        <p>
          © {CURRENT_YEAR} {BUSINESS.name} · {BUSINESS.location}
        </p>
      </div>
    </footer>
  );
}
