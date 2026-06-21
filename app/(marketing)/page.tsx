import { createServer } from "@/lib/db/supabase";
import HeroSection from "@/components/landing/hero";
import SocialProofBar from "@/components/landing/social-proof-bar";
import UseCases from "@/components/landing/use-cases";
import FeaturesBento from "@/components/landing/features";
import HowItWorks from "@/components/landing/how-it-works";
import PricingPreview from "@/components/landing/pricing";
import Testimonials from "@/components/landing/social-proof";
import FAQSection from "@/components/landing/faqs";
import FinalCTA from "@/components/landing/final-cta";
import StickyMobileCTA from "@/components/landing/sticky-mobile-cta";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  let user = null;
  try {
    const supabase = await createServer();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Suppress error in case Supabase is not fully configured yet
  }

  const ctaRoute = user ? "/dashboard" : "/login";
  const ctaLabel = user ? "Go to Dashboard" : "Get Started - It's Free";

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-hidden transition-colors duration-200">
      {/* Shared subtle background glow details */}
      <div className="absolute top-[800px] left-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[1600px] right-1/4 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Hero Section */}
      <HeroSection ctaRoute={ctaRoute} ctaLabel={ctaLabel} />

      {/* Social Proof Stats Bar */}
      <SocialProofBar />

      {/* Use Cases Scenarios */}
      <UseCases />

      {/* Bento Grid Features */}
      <FeaturesBento />

      {/* How It Works */}
      <HowItWorks />

      {/* Pricing Preview */}
      <PricingPreview />

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ Section */}
      <FAQSection />

      {/* Final CTA Banner */}
      <FinalCTA ctaRoute={ctaRoute} />

      {/* Sticky Mobile CTA bar */}
      <StickyMobileCTA ctaRoute={ctaRoute} />
    </div>
  );
}
