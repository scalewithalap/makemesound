import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";

export default function SocialProof() {
  const testimonials = [
    {
      name: "Sarah Jenkins",
      role: "Product Manager",
      quote: "MakeMeSound is an absolute lifesaver. I tend to write very direct, blunt drafts. With the 'Polite' filter, I can turn them into professional updates in two clicks. My team appreciates the change!",
      rating: 5,
    },
    {
      name: "Alex Rivera",
      role: "Marketing Consultant",
      quote: "I use the 'Flirty' and 'Casual Cool' tones for drafting social media captions. It saves me so much creative energy. I can just type the raw message, select the tone, and post.",
      rating: 5,
    },
    {
      name: "Marcus Chen",
      role: "Customer Success Lead",
      quote: "The ability to check variation history is amazing. I can keep multiple options for the same customer response and pick the one that feels the most empathetic. Incredible utility.",
      rating: 5,
    },
  ];

  return (
    <section className="py-20 bg-muted/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground mb-4">
            Loved by builders, creators, and professionals
          </h2>
          <p className="text-muted-foreground text-lg font-medium">
            See how others are transforming their everyday messages with MakeMeSound.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <Card key={idx} className="p-8 bg-card flex flex-col justify-between group hover:scale-[1.01] transition-transform duration-200 border-border/60">
              <div>
                {/* Rating */}
                <div className="flex gap-1 mb-6 text-amber-500">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-current" />
                  ))}
                </div>
                {/* Quote */}
                <p className="text-foreground/90 text-sm font-semibold leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
              </div>
              
              {/* Profile */}
              <div className="flex items-center gap-3 pt-6 border-t border-border/60">
                <div className="w-10 h-10 rounded-full bg-linear-to-br from-primary/30 to-violet-500/20 border border-primary/20 flex items-center justify-center font-extrabold text-sm text-primary uppercase">
                  {t.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-foreground">
                    {t.name}
                  </h4>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {t.role}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
