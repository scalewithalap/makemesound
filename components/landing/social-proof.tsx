import { Card } from "@/components/ui/card";
import { Star, ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function Testimonials() {
  const testimonials = [
    {
      name: "Sarah J.",
      role: "Product Manager",
      avatar: "https://images.pexels.com/photos/1251828/pexels-photo-1251828.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
      quote: "I used to spend 15 minutes rewriting every client email to not sound too blunt. Now I paste, tap 'Polite,' and it's done in 3 seconds. My team literally asked what changed.",
      rating: 5,
    },
    {
      name: "Alex R.",
      role: "Content Creator",
      avatar: "https://images.pexels.com/photos/3762372/pexels-photo-3762372.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
      quote: "I write 20+ social captions a day. The 'Casual Cool' tone is insane — it gives my posts that effortless vibe I could never nail manually. Saved me 2 hours every single day.",
      rating: 5,
    },
    {
      name: "Marcus C.",
      role: "Customer Success Lead",
      avatar: "https://images.pexels.com/photos/212288/pexels-photo-212288.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
      quote: "My CSAT scores went up 18% after I started running customer responses through MakeMeSound. The 'Polite' + 'Professional' combo is chef's kiss for de-escalation.",
      rating: 5,
    },
  ];

  return (
    <section id="testimonials" className="py-20 bg-muted/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4">
            Don't take our word for it.
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium">
            Here's what real users say after their first week with MakeMeSound.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <Card key={idx} className="p-8 bg-card flex flex-col justify-between group hover:scale-[1.01] hover:border-primary/25 transition-all duration-200 border-border/60 shadow-sm">
              <div>
                {/* Rating & Verified badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex gap-1 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4.5 h-4.5 fill-current" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-sm border border-emerald-500/20">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>
                {/* Quote */}
                <p className="text-foreground/90 text-sm font-semibold leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
              </div>
              
              {/* Profile */}
              <div className="flex items-center gap-3 pt-6 border-t border-border/60">
                <Image
                  src={t.avatar}
                  alt={t.name}
                  width={40}
                  height={40}
                  className="rounded-full object-cover border border-primary/20"
                />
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
