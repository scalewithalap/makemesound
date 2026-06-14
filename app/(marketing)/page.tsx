import { createServer } from "@/lib/db/supabase";
import HeroSection from "@/components/landing/hero-section";
import FeaturesBento from "@/components/landing/features-bento";
import HowItWorks from "@/components/landing/how-it-works";
import SocialProof from "@/components/landing/social-proof";
import PricingPreview from "@/components/landing/pricing-preview";
import FAQSection from "@/components/landing/faq-section";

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

      {/* Bento Grid Features */}
      <FeaturesBento />

      {/* How It Works */}
      <HowItWorks />

      {/* Social Proof / Reviews */}
      <SocialProof />

      {/* Pricing Preview */}
      <PricingPreview />

      {/* FAQ Section */}
      <FAQSection />
    </div>
  );
}
