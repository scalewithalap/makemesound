"use client";

import Image from "next/image";
import { ArrowRight, Smile, Heart, Briefcase, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

const USE_CASES_DATA = [
  {
    title: "Defuse a tense work email",
    tag: "Polite",
    icon: Smile,
    tagColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    image: "https://images.pexels.com/photos/1251828/pexels-photo-1251828.jpeg?auto=compress&cs=tinysrgb&w=600",
    before: "I told you three times. Do your job or I'll escalate this.",
    after: "I'd like to follow up on the items we discussed. Could you share an update when you get a chance?",
  },
  {
    title: "Nail the perfect text back",
    tag: "Flirty",
    icon: Heart,
    tagColor: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20",
    image: "https://images.pexels.com/photos/3921368/pexels-photo-3921368.jpeg?auto=compress&cs=tinysrgb&w=600",
    before: "Yeah that was fun. We should do it again sometime I guess.",
    after: "Last night was amazing 😊 I'm already thinking about round two...",
  },
  {
    title: "Sound like a leader on Slack",
    tag: "Diplomatic",
    icon: Briefcase,
    tagColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    image: "https://images.pexels.com/photos/7362/pexels-photo-7362.jpeg?auto=compress&cs=tinysrgb&w=600",
    before: "Everyone needs to finish their tasks. We're behind.",
    after: "Team — let's align on our deliverables by EOD Thursday so we stay on track for the sprint close.",
  },
  {
    title: "Write social posts that pop",
    tag: "Casual Cool",
    icon: Sparkles,
    tagColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    image: "https://images.pexels.com/photos/3762372/pexels-photo-3762372.jpeg?auto=compress&cs=tinysrgb&w=600",
    before: "We just launched a new feature. Check it out.",
    after: "okay we kinda went off 🔥 new feature just dropped and it's giving everything. go check it rn",
  },
];

export default function UseCases() {
  return (
    <section id="use-cases" className="py-24 bg-background relative overflow-hidden">
      {/* Decorative glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-[600px] bg-linear-to-b from-primary/5 via-fuchsia-500/3 to-transparent blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4 leading-tight">
            See how people use MakeMeSound every day
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium">
            From work emails to flirty texts — your tone, perfected in seconds.
          </p>
        </div>

        {/* Use Cases Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {USE_CASES_DATA.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card
                key={idx}
                className="group overflow-hidden bg-card/65 dark:bg-card/30 border border-border/40 hover:border-primary/25 rounded-2xl flex flex-col sm:flex-row shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.01]"
              >
                {/* Image side */}
                <div className="relative w-full sm:w-44 h-48 sm:min-h-[220px] shrink-0 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transform group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, 176px"
                    priority={idx < 2}
                  />
                  <div className="absolute inset-0 bg-linear-to-t sm:bg-linear-to-r from-card/95 via-transparent to-transparent sm:from-transparent z-10" />
                </div>

                {/* Content side */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header line with Tag */}
                    <div className="flex items-center justify-between mb-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${item.tagColor}`}>
                        <Icon className="w-3 h-3" />
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-lg text-foreground mb-4">
                      {item.title}
                    </h3>

                    {/* Before / After comparisons */}
                    <div className="space-y-3">
                      {/* Before (Raw Draft) */}
                      <div className="flex items-start gap-2 text-xs">
                        <span className="px-1.5 py-0.5 rounded-sm bg-destructive/10 text-destructive font-bold uppercase shrink-0 mt-0.5 scale-90">
                          Draft
                        </span>
                        <p className="text-muted-foreground font-medium italic">
                          "{item.before}"
                        </p>
                      </div>

                      {/* Transition indicator */}
                      <div className="flex justify-start pl-8 text-primary/40">
                        <ArrowRight className="w-4 h-4 transform rotate-90 sm:rotate-0" />
                      </div>

                      {/* After (Transformed) */}
                      <div className="flex items-start gap-2 text-xs">
                        <span className="px-1.5 py-0.5 rounded-sm bg-primary/10 text-primary font-bold uppercase shrink-0 mt-0.5 scale-90">
                          Sound
                        </span>
                        <p className="text-foreground font-bold">
                          "{item.after}"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
