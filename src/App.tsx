import { Challenge } from "./components/Challenge";
import { CoachProfile } from "./components/CoachProfile";
import { ComparisonTable } from "./components/ComparisonTable";
import { Faq } from "./components/Faq";
import { FinalCta } from "./components/FinalCta";
import { Footer } from "./components/Footer";
import { ForgeHero } from "./components/ForgeHero";
import { Header } from "./components/Header";
import { HowItWorks } from "./components/HowItWorks";
import { PaymentInfo } from "./components/PaymentInfo";
import { PlanFinder } from "./components/PlanFinder";
import { PricingCards } from "./components/PricingCards";
import { SignupForm } from "./components/SignupForm";
import { SkipLink } from "./components/SkipLink";
import { WhatsAppFloat } from "./components/WhatsAppFloat";
import { WhatToExpect } from "./components/WhatToExpect";
import { PlanSelectionProvider } from "./context/PlanSelectionContext";

export default function App() {
  return (
    <PlanSelectionProvider>
      {/* Explicit dark background + light text on the actual root-rendered
          element, so every section inherits the right colors by default
          regardless of what a host page's own CSS does to <body>. */}
      <div className="min-h-screen bg-bg text-ink">
        <SkipLink />
        <Header />
        <main id="main">
          <ForgeHero />
          <PlanFinder />
          <PricingCards />
          <ComparisonTable />
          <PaymentInfo />
          <HowItWorks />
          <Challenge />
          <CoachProfile />
          <WhatToExpect />
          <SignupForm />
          <Faq />
          <FinalCta />
        </main>
        <Footer />
        <WhatsAppFloat />
      </div>
    </PlanSelectionProvider>
  );
}
