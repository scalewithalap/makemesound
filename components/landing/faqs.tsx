"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TIER_LIMITS } from "@/lib/config/tier-limits";

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      question: "What makes MakeMeSound different from standard ChatGPT or AI tools?",
      answer:
        "We hate generic AI slop. Standard AI chatbots default to robotic buzzwords ('delve', 'tapestry', 'testament', 'crucial landscape'), hollow puffery, and unnatural grammar. MakeMeSound runs on a specialized human writing engine with 28+ banned machine tells, zero cheesy fillers, and natural human rhythms that sound authentically like you.",
    },
    {
      question: "What is MakeMeSound?",
      answer:
        "MakeMeSound is an AI-powered communication copilot. Paste any raw message, email draft, or slack thread and instantly rewrite it across 105 distinct tone variations (from Polite and Flirty to Executive Brief and Firm Boundary) to match your exact context.",
    },
    {
      question: "How does the tone transformation work?",
      answer:
        "We use advanced streaming language models tuned specifically for behavioral and stylistic adjustments. When you pick a tone, our engine restructures phrasing, emotional nuance, and delivery while locking down all factual details, names, numbers, and custom dictionary rules.",
    },
    {
      question: "Is my data and message history secure?",
      answer:
        "Yes, security is a core priority. We use Supabase Database with strict Row Level Security (RLS) policies. Only you can view or access your transformation history, and your drafts are never sold or used for public model training.",
    },
    {
      question: "What AI models power MakeMeSound?",
      answer: `${TIER_LIMITS.free.name} transformations run on blazing-fast Google Gemini 3.1 Flash-Lite. ${TIER_LIMITS.silver.name} upgrades you to Gemini 3.5 Flash-Lite with expanded character limits, and ${TIER_LIMITS.gold.name} unlocks Gemini 3.7 Flash for state-of-the-art stylistic nuance with Cloudflare AI Gateway backup failover.`,
    },
    {
      question: "Can I use MakeMeSound for free?",
      answer: `Yes! Our ${TIER_LIMITS.free.name} plan provides ${TIER_LIMITS.free.dailyTransformations} transformations per day, ${TIER_LIMITS.free.maxCharsPerMessage.toLocaleString()} characters per message, and access to all core tones forever with no credit card required.`,
    },
    {
      question: "Can I cancel my paid subscription?",
      answer:
        "Absolutely. You can manage, upgrade, or cancel your subscription at any time with a single click via the Lemon Squeezy customer portal in your account settings.",
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 bg-background relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4">
            Got questions? We've got answers.
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium">
            Everything you need to know about MakeMeSound, our models, and
            billing.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <Card
                key={index}
                className={cn(
                  "glass-card border-border/40 transition-all duration-200 overflow-hidden cursor-pointer",
                  isOpen && "border-primary/40 shadow-sm",
                )}
                onClick={() => toggleFAQ(index)}
              >
                <div className="p-6 flex items-center justify-between gap-4">
                  <h3 className="font-black text-base sm:text-lg text-foreground">
                    {faq.question}
                  </h3>
                  <div
                    className={cn(
                      "p-1.5 rounded-full bg-muted border border-border shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180 bg-primary/10 border-primary/20",
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-muted-foreground",
                        isOpen && "text-primary",
                      )}
                    />
                  </div>
                </div>
                {isOpen && (
                  <div className="px-6 pb-6 pt-0 text-sm text-muted-foreground font-medium leading-relaxed border-t border-border/20 mt-2">
                    <p className="pt-4">{faq.answer}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
