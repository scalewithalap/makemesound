"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      question: "What is MakeMeSound?",
      answer:
        "MakeMeSound is an AI-powered text transformation copilot. It allows you to paste any message, script, or email draft and instantly rewrite it using 6 distinct tones (like Polite, Flirty, Casual Cool, Romantic, Angry, or Professional) to perfectly match your communication context.",
    },
    {
      question: "How does the tone transformation work?",
      answer:
        "We use state-of-the-art Large Language Models (LLMs) tuned specifically for behavioral and stylistic adjustments. When you select a tone, our engine restructures the wording, politeness levels, and delivery style while preserving your core message.",
    },
    {
      question: "Is my data and message history secure?",
      answer:
        "Yes, security is a core priority. We use Supabase Database with strict Row Level Security (RLS) policies. This means only you can view or access your transformation history, and your drafts are never shared or used for unauthorized purposes.",
    },
    {
      question: "What AI models are used?",
      answer:
        "Free plan transformations use standard language models. The Silver plan upgrades you to premium models like DeepSeek, and the Gold plan grants access to our state-of-the-art Ultra models, delivering superior nuance and intelligence.",
    },
    {
      question: "Can I use MakeMeSound for free?",
      answer:
        "Yes! Our Free plan provides 3 transformations per day, 500 characters per message, and access to all 6 core tones. You can use it forever without a credit card.",
    },
    {
      question: "Can I cancel my paid subscription?",
      answer:
        "Absolutely. You can manage, upgrade, or cancel your subscription at any time via the secure Lemon Squeezy customer portal linked directly from your account settings.",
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
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4 flex items-center justify-center gap-2">
            <HelpCircle className="w-8 h-8 text-primary" />
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground text-lg font-medium">
            Everything you need to know about the platform, security, and plans.
          </p>
        </div>

        {/* Custom Accordion FAQ List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <Card
                key={index}
                className={cn(
                  "border border-border/40 transition-all duration-300 overflow-hidden bg-card/50 dark:bg-card/30 backdrop-blur-sm rounded-xl cursor-pointer",
                  isOpen
                    ? "shadow-lg shadow-primary/5 border-primary/25 bg-card/85"
                    : "hover:border-border/60 hover:bg-card/70",
                )}
                onClick={() => toggleFAQ(index)}
              >
                {/* FAQ Header */}
                <button
                  type="button"
                  className="w-full flex items-center justify-between p-6 text-left font-bold text-base sm:text-lg text-foreground focus:outline-none"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 text-muted-foreground transition-transform duration-300 shrink-0 ml-4",
                      isOpen ? "rotate-180 text-primary" : "",
                    )}
                  />
                </button>

                {/* FAQ Answer */}
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-in-out font-medium text-muted-foreground text-sm sm:text-base px-6",
                    isOpen
                      ? "grid-rows-[1fr] pb-6 opacity-100"
                      : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden leading-relaxed">
                    {faq.answer}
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
