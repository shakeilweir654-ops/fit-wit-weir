import { useEffect, useRef, useState } from "react";
import logo from "../assets/logo.webp";
import { useActiveSection } from "../hooks/useActiveSection";
import { CloseIcon, MenuIcon } from "./icons";

const NAV_LINKS = [
  { href: "#finder", id: "finder", label: "Find my plan" },
  { href: "#plans", id: "plans", label: "Plans" },
  { href: "#how", id: "how", label: "How it works" },
  { href: "#challenge", id: "challenge", label: "Challenge" },
  { href: "#faq", id: "faq", label: "FAQ" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const activeId = useActiveSection(NAV_LINKS.map((l) => l.id));

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="divider-bottom sticky top-0 z-20 bg-bg/92 backdrop-blur-md">
      <div className="wrap relative flex min-h-[68px] items-center gap-5">
        <a href="#home" aria-label="Fit Wit Weir home" className="block shrink-0">
          <img
            src={logo}
            alt="Fit Wit Weir"
            width={51}
            height={46}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="block h-[42px] w-auto sm:h-[46px]"
          />
        </a>

        <button
          ref={menuBtnRef}
          className="ml-auto grid h-12 w-12 place-items-center rounded-[10px] border border-line bg-transparent text-ink transition-colors hover:border-cyan md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>

        <nav
          ref={navRef}
          id="main-nav"
          aria-label="Main"
          className={`${
            open ? "flex animate-menu-in" : "hidden"
          } divider-bottom absolute inset-x-0 top-[68px] flex-col items-stretch gap-0 bg-bg px-[max(4vw,16px)] pb-4 pt-2 shadow-[0_12px_24px_rgba(0,0,0,0.35)] md:static md:flex md:ml-auto md:flex-row md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                data-active={isActive}
                className={`nav-link border-b border-line py-3.5 text-[17px] font-medium no-underline transition-colors hover:text-ink md:border-0 md:px-2.5 md:py-2.5 md:text-[15px] ${
                  isActive ? "text-ink" : "text-[#C9D5DF]"
                }`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            );
          })}
          <a href="#start" className="btn btn-pri mt-3 md:mt-0 md:ml-2" onClick={() => setOpen(false)}>
            Get started
          </a>
        </nav>
      </div>
    </header>
  );
}
