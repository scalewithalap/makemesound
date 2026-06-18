import { Card } from "@/components/ui/card";
import { Mail, MessageSquare, Clock, ShieldCheck } from "lucide-react";

export const metadata = {
  title: `Contact Us | ${process.env.NEXT_PUBLIC_APP_NAME || "MakeMeSound"}`,
  description:
    "Get in touch with the MakeMeSound support team for billing, feedback, or feature requests.",
};

export default function ContactPage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-hidden transition-colors duration-200 py-16 md:py-24">
      {/* Background glow details */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-linear-to-b from-primary/5 via-primary/0 to-transparent blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-6">
            Get in touch with us
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium leading-relaxed">
            Have questions about pricing, features, security, or want to suggest
            custom tones? We are here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Email */}
          <Card className="p-8 bg-card flex flex-col justify-between items-start hover:scale-[1.01] transition-transform duration-200 border-border/60">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center mb-6">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-foreground mb-3">
                Email Support
              </h3>
              <p className="text-muted-foreground text-sm font-semibold leading-relaxed mb-6">
                Reach our customer support team directly. We answer all general
                inquiries, billing help, and feedback.
              </p>
            </div>
            <div>
              <span className="font-extrabold text-sm text-primary">
                support@makemesound.xyz
              </span>
            </div>
          </Card>

          {/* Card 2: Speed */}
          <Card className="p-8 bg-card flex flex-col justify-between items-start hover:scale-[1.01] transition-transform duration-200 border-border/60">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50 flex items-center justify-center mb-6">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-foreground mb-3">
                Response Times
              </h3>
              <p className="text-muted-foreground text-sm font-semibold leading-relaxed">
                Our team monitors support requests daily. Free users receive
                replies within 24-48 hours. Paid subscribers receive priority
                responses under 12 hours.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-amber-600 dark:text-amber-400">
              <span>Average response: ~14 hours</span>
            </div>
          </Card>

          {/* Card 3: Enterprise & Collaboration */}
          <Card className="p-8 bg-card flex flex-col justify-between items-start hover:scale-[1.01] transition-transform duration-200 border-border/60">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-foreground mb-3">
                Security & Custom Tones
              </h3>
              <p className="text-muted-foreground text-sm font-semibold leading-relaxed">
                If your business requires a custom API setup, customized client
                voice models, or bulk user onboarding, reach out for custom
                pricing.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>Enterprise deployments ready</span>
            </div>
          </Card>
        </div>

        {/* Support disclaimer notice */}
        <div className="mt-16 text-center max-w-lg mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground bg-muted/40 px-4 py-2 rounded-xl border border-border/40">
            <MessageSquare className="w-4 h-4 text-primary shrink-0" />
            <span>
              For Lemon Squeezy billing cancellations, check the Customer Portal
              in your Dashboard.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
