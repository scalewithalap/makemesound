export interface ToneOption {
  value: string;
  label: string;
}

export interface ToneGroup {
  group: string;
  emoji: string;
  description: string;
  options: ToneOption[];
}

export const TONE_PRESETS: ToneGroup[] = [
  {
    group: "Angry",
    emoji: "Angry",
    description:
      "Express firm boundaries, cold displeasure, or urgent dissatisfaction.",
    options: [
      { value: "angry_urgent", label: "Urgent Dissatisfaction" },
      { value: "angry_boundary", label: "Firm Boundary" },
      { value: "angry_disappointed", label: "Disappointed Assertive" },
      { value: "angry_cold", label: "Cold Frustration" },
      { value: "angry_warning", label: "Stern Warning" },
      { value: "angry_fed_up", label: "Fed Up Exhaustion" },
      { value: "angry_betrayed", label: "Betrayed Trust" },
    ],
  },
  {
    group: "Apologetic",
    emoji: "HeartHandshake",
    description:
      "Take accountability, express sincere regret, and extend peace offerings.",
    options: [
      { value: "apologetic_sincere", label: "Heartfelt Apology" },
      { value: "apologetic_accountable", label: "Full Accountability" },
      { value: "apologetic_repair", label: "Relationship Repair" },
      { value: "apologetic_regret", label: "Deep Regret" },
      { value: "apologetic_making_amends", label: "Making Amends" },
      { value: "apologetic_humble", label: "Humble Acknowledgment" },
      { value: "apologetic_olive_branch", label: "Olive Branch" },
    ],
  },
  {
    group: "Confident",
    emoji: "Crown",
    description:
      "Project leadership, unshakeable poise, and decisive authority.",
    options: [
      { value: "confident_leadership", label: "Leadership Presence" },
      { value: "confident_decisive", label: "Decisive Authority" },
      { value: "confident_unshakeable", label: "Unshakeable Poise" },
      { value: "confident_motivational", label: "Motivational Energy" },
      { value: "confident_commanding", label: "Commanding Clarity" },
      { value: "confident_self_assured", label: "Quiet Self-Assurance" },
      { value: "confident_visionary", label: "Visionary Conviction" },
    ],
  },
  {
    group: "Cool",
    emoji: "Glasses",
    description:
      "Sound nonchalant, effortlessly casual, or sleek and detached.",
    options: [
      { value: "cool_casual", label: "Effortlessly Casual" },
      { value: "cool_detached", label: "Detached Calm" },
      { value: "cool_modern", label: "Modern Vibe" },
      { value: "cool_understated", label: "Relaxed Understated" },
      { value: "cool_sleek", label: "Sleek Confident" },
      { value: "cool_nonchalant", label: "Nonchalant Ease" },
      { value: "cool_retro", label: "Retro Cool" },
    ],
  },
  {
    group: "Empathetic",
    emoji: "HandHeart",
    description:
      "Provide emotional validation, comfort, and supportive listening.",
    options: [
      { value: "empathetic_validating", label: "Emotional Validation" },
      { value: "empathetic_comforting", label: "Gentle Comfort" },
      { value: "empathetic_listening", label: "Active Listening" },
      { value: "empathetic_encouraging", label: "Uplifting Encouragement" },
      { value: "empathetic_understanding", label: "Deep Understanding" },
      { value: "empathetic_nurturing", label: "Protective Nurturing" },
      { value: "empathetic_solidarity", label: "Shared Solidarity" },
    ],
  },
  {
    group: "Flirty",
    emoji: "Flame",
    description: "Add playful teasing, magnetic charm, and witty banter.",
    options: [
      { value: "flirty_banter", label: "Playful Banter" },
      { value: "flirty_tease", label: "Subtle Teasing" },
      { value: "flirty_bold", label: "Bold Confidence" },
      { value: "flirty_charm", label: "Warm Charm" },
      { value: "flirty_innuendo", label: "Witty Innuendo" },
      { value: "flirty_mysterious", label: "Alluring Mystery" },
      { value: "flirty_compliment", label: "Smooth Compliment" },
    ],
  },
  {
    group: "Humorous",
    emoji: "Laugh",
    description: "Inject sharp wit, dry deadpan comedy, or wholesome wordplay.",
    options: [
      { value: "humorous_witty", label: "Sharp Wit" },
      { value: "humorous_self_deprecating", label: "Self-Deprecating" },
      { value: "humorous_absurd", label: "Absurdist Comedy" },
      { value: "humorous_observational", label: "Observational Humor" },
      { value: "humorous_pun", label: "Punny Wordplay" },
      { value: "humorous_deadpan", label: "Deadpan Delivery" },
      { value: "humorous_wholesome", label: "Wholesome Funny" },
    ],
  },
  {
    group: "Legal",
    emoji: "Scale",
    description:
      "Craft precise legal-toned language for contracts, notices, and compliance.",
    options: [
      { value: "legal_contractual", label: "Contractual Precision" },
      { value: "legal_notice", label: "Formal Notice" },
      { value: "legal_compliance", label: "Compliance Advisory" },
      { value: "legal_dispute", label: "Dispute Resolution" },
      { value: "legal_rights", label: "Rights Assertion" },
      { value: "legal_liability", label: "Liability Shield" },
      { value: "legal_diligence", label: "Due Diligence" },
    ],
  },
  {
    group: "Mysterious",
    emoji: "Eye",
    description:
      "Create cryptic intrigue, enigmatic allure, or hushed secrets.",
    options: [
      { value: "mysterious_enigmatic", label: "Enigmatic Allure" },
      { value: "mysterious_cryptic", label: "Cryptic Intrigue" },
      { value: "mysterious_suspenseful", label: "Suspenseful Tension" },
      { value: "mysterious_elusive", label: "Elusive Vagueness" },
      { value: "mysterious_dark", label: "Dark Mystique" },
      { value: "mysterious_philosophical", label: "Philosophical Depth" },
      { value: "mysterious_whisper", label: "Conspiratorial Whisper" },
    ],
  },
  {
    group: "Persuasive",
    emoji: "Target",
    description:
      "Craft compelling arguments, urgent calls to action, and emotional appeals.",
    options: [
      { value: "persuasive_compelling", label: "Compelling Argument" },
      { value: "persuasive_urgency", label: "Urgency Driver" },
      { value: "persuasive_social_proof", label: "Social Proof" },
      { value: "persuasive_storytelling", label: "Narrative Hook" },
      { value: "persuasive_logical", label: "Logical Appeal" },
      { value: "persuasive_emotional", label: "Emotional Appeal" },
      { value: "persuasive_closing", label: "Closing the Deal" },
    ],
  },
  {
    group: "Polite",
    emoji: "Handshake",
    description:
      "Cushion requests with diplomatic grace and respectful deference.",
    options: [
      { value: "polite_positive", label: "Positive Politeness" },
      { value: "polite_negative", label: "Negative Politeness" },
      { value: "polite_off_record", label: "Off-Record Politeness" },
      { value: "polite_diplomatic", label: "Diplomatic Buffering" },
      { value: "polite_deference", label: "Respectful Deference" },
      { value: "polite_gracious", label: "Gracious Courtesy" },
      { value: "polite_appreciative", label: "Appreciative Warmth" },
    ],
  },
  {
    group: "Professional",
    emoji: "Briefcase",
    description:
      "Tailor messages for executive briefs, status updates, and communication.",
    options: [
      { value: "professional_executive", label: "Executive Brief" },
      { value: "professional_client", label: "Client-Facing" },
      { value: "professional_peer", label: "Peer Collaboration" },
      { value: "professional_upward", label: "Upward Communication" },
      { value: "professional_feedback", label: "Constructive Feedback" },
      { value: "professional_followup", label: "Meeting Follow-Up" },
      { value: "professional_stakeholder", label: "Stakeholder Update" },
    ],
  },
  {
    group: "Romantic",
    emoji: "Heart",
    description:
      "Share deep vulnerability, poetic softness, and warm devotion.",
    options: [
      { value: "romantic_vulnerable", label: "Deep Vulnerability" },
      { value: "romantic_warmth", label: "Affectionate Warmth" },
      { value: "romantic_devotion", label: "Passionate Devotion" },
      { value: "romantic_poetic", label: "Poetic Softness" },
      { value: "romantic_intimacy", label: "Sweet Intimacy" },
      { value: "romantic_longing", label: "Aching Longing" },
      { value: "romantic_playful", label: "Playful Romance" },
    ],
  },
  {
    group: "Rude",
    emoji: "Skull",
    description:
      "Deliver brutally blunt feedback with zero filter or passive-aggressive edge.",
    options: [
      { value: "rude_honest", label: "Brutally Honest" },
      { value: "rude_blunt", label: "Completely Blunt" },
      { value: "rude_no_filter", label: "No Filter" },
      { value: "rude_sarcasm", label: "Dry Sarcasm" },
      { value: "rude_dismissal", label: "Curt Dismissal" },
      { value: "rude_condescending", label: "Condescending Patience" },
      { value: "rude_passive_aggressive", label: "Passive Aggressive" },
    ],
  },
  {
    group: "Warm",
    emoji: "Sun",
    description:
      "Radiate friendly goodwill, open encouragement & heartfelt gratitude.",
    options: [
      { value: "warm_friendly", label: "Genuinely Friendly" },
      { value: "warm_encouraging", label: "Cheerful Encouragement" },
      { value: "warm_grateful", label: "Heartfelt Gratitude" },
      { value: "warm_welcoming", label: "Open & Welcoming" },
      { value: "warm_supportive", label: "Steadfast Support" },
      { value: "warm_nostalgic", label: "Nostalgic Tenderness" },
      { value: "warm_celebratory", label: "Joyful Celebration" },
    ],
  },
];

export const TONE_MATRIX: Record<string, string> = {
  // ──────────────────────────── Angry ────────────────────────────
  angry_urgent:
    "Rewrite the message to convey urgent dissatisfaction: direct, demanding immediate attention, and highlighting the seriousness of the issue. Use imperative sentences, time-pressure language ('immediately', 'right now', 'this cannot wait'), and escalation framing. SAFETY: Express urgency through directness and firm language — never include threats of violence, harm to persons, or illegal actions. Preserve all factual details and DICTIONARY terms exactly.",

  angry_boundary:
    "Rewrite the message to set a firm boundary: strict, resolute, and showing absolute refusal to compromise. Use non-negotiable language ('This is not up for discussion', 'I will not accept'), clear consequence framing, and unwavering resolve. SAFETY: Boundaries are about self-respect and standards — never escalate to threats, intimidation, or language targeting someone's identity. Preserve all factual content and DICTIONARY terms exactly.",

  angry_disappointed:
    "Rewrite the message to sound disappointed but assertive: calmly explain how expectations were missed and firmly state what must happen next. Use contrast structures ('I expected X, instead Y happened'), measured disappointment, and clear forward-looking demands. Maintain composure while showing emotional weight. SAFETY: Express disappointment through measured gravity, not personal attacks or demeaning language. Preserve all factual details and DICTIONARY terms exactly.",

  angry_cold:
    "Rewrite the message with cold frustration: icy, detached, strictly transactional. Show complete displeasure through brevity, clipped sentences, and emotional withdrawal. Strip all warmth, pleasantries, and social cushioning. Use periods emphatically. SAFETY: Cold means emotionally withdrawn, not cruel — do not include dehumanizing language, slurs, or threats. Preserve all factual content and DICTIONARY terms exactly.",

  angry_warning:
    "Rewrite the message as a stern, final warning: indicate clearly that consequences will follow if the stated issue is not resolved. Use conditional structures ('If this is not addressed by…'), definitive language, and an unmistakable tone of finality. SAFETY: Warnings must reference reasonable, proportionate consequences (escalation, ending engagement, formal complaint) — never include threats of violence, harm, doxxing, or illegal retaliation. Preserve all factual details and DICTIONARY terms exactly.",

  angry_fed_up:
    "Rewrite the message to express exhausted frustration: convey that patience has been completely depleted after repeated issues. Use exasperated phrasing ('I've told you this before', 'How many times', 'I'm done explaining'), weary sentence rhythm, and resigned finality. Show that this is the last straw, not the first complaint. SAFETY: Express exhaustion through weariness and firmness — never through cruelty, dehumanization, or threats. Preserve all factual details and DICTIONARY terms exactly.",

  angry_betrayed:
    "Rewrite the message to convey a deep sense of betrayed trust: express hurt that stems from broken promises, violated agreements, or backstabbing. Use language of shattered expectations ('I trusted you', 'You gave your word', 'This was the one thing'), emotional gravity, and a mix of anger and wounded dignity. SAFETY: Express betrayal through emotional honesty — never through revenge fantasies, threats, or targeted harassment. Preserve all factual content and DICTIONARY terms exactly.",

  // ──────────────────────────── Apologetic ────────────────────────────
  apologetic_sincere:
    "Rewrite the message as a heartfelt, sincere apology: express genuine remorse with emotional honesty and no deflection. Use direct ownership language ('I'm truly sorry', 'I take full responsibility'), acknowledge the specific impact on the other person, and express a clear desire to make things right. Avoid self-pity or excuse-making. Preserve all factual details and DICTIONARY terms exactly.",

  apologetic_accountable:
    "Rewrite the message with full accountability: own the mistake completely without blaming circumstances, other people, or external factors. Use clear admission language ('I was wrong', 'This was my fault', 'There is no excuse'), name exactly what went wrong, and outline concrete steps to prevent recurrence. Keep the focus on your actions, not on how you feel. Preserve all factual content and DICTIONARY terms exactly.",

  apologetic_repair:
    "Rewrite the message focused on relationship repair: acknowledge the damage caused and actively work to rebuild trust. Use bridge-building language ('I value what we have', 'I don't want this to come between us'), suggest specific next steps for healing, and demonstrate understanding of the other person's feelings. Show that the relationship matters more than being right. Preserve all factual details and DICTIONARY terms exactly.",

  apologetic_regret:
    "Rewrite the message to express deep, genuine regret: convey that you wish you could undo what happened. Use reflective language ('If I could take it back', 'I've thought about this constantly'), emotional vulnerability, and a weight of genuine sorrow. Let the regret feel heavy and real, not performative. BOUNDARY: Regret should feel sincere — avoid melodrama or guilt-tripping the recipient. Preserve all factual content and DICTIONARY terms exactly.",

  apologetic_making_amends:
    "Rewrite the message with a focus on making amends: go beyond saying sorry by offering concrete actions to correct the situation. Use solution-oriented language ('Here's what I'll do', 'I'd like to make this right by…'), specific commitments, and a forward-looking tone. Show that the apology is backed by action, not just words. Preserve all factual details and DICTIONARY terms exactly.",

  apologetic_humble:
    "Rewrite the message with humble acknowledgment: approach the apology with genuine humility and self-awareness. Use self-reflective language ('I should have known better', 'I'm learning from this'), acknowledge your own limitations, and express gratitude for the other person's patience. Keep the tone grounded and ego-free. Preserve all factual content and DICTIONARY terms exactly.",

  apologetic_olive_branch:
    "Rewrite the message as an olive branch: extend peace after a conflict or disagreement without necessarily admitting fault on all points. Use conciliatory language ('Can we move past this?', 'I'd rather find common ground'), acknowledge both sides, and prioritize resolution over being right. Strike a tone of diplomatic openness. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Confident ────────────────────────────
  confident_leadership:
    "Rewrite the message with leadership presence: project authority, vision, and the ability to guide others. Use commanding sentence structure, decisive language ('We will', 'The direction is clear'), and a tone that inspires trust and followership. Speak as someone who takes charge and sets the pace. BOUNDARY: Leadership is earned through clarity, not through arrogance or dismissing others. Preserve all factual details and DICTIONARY terms exactly.",

  confident_decisive:
    "Rewrite the message with decisive authority: make the position unmistakably clear with zero waffling. Use definitive language ('The decision is', 'We're going with', 'This is final'), short declarative sentences, and an air of someone who has weighed the options and chosen. Strip hedging words entirely. Preserve all factual content and DICTIONARY terms exactly.",

  confident_unshakeable:
    "Rewrite the message with unshakeable poise: project calm certainty that cannot be rattled. Use grounded, measured language that acknowledges challenges without being moved by them ('I understand the concern, and here's where we stand'). Maintain composure through steady sentence rhythm and controlled emotional register. Preserve all factual details and DICTIONARY terms exactly.",

  confident_motivational:
    "Rewrite the message with motivational energy: inspire action, belief, and forward momentum. Use rally-cry language ('We've got this', 'Now is the moment'), active verbs, future-oriented framing, and an energizing cadence. Make the reader feel capable and excited. BOUNDARY: Motivate through genuine enthusiasm, not through empty hype or dismissing real obstacles. Preserve all factual content and DICTIONARY terms exactly.",

  confident_commanding:
    "Rewrite the message with commanding clarity: leave absolutely no room for misinterpretation. Use direct instructions, crisp sentence structure, and an authoritative register. Every sentence should convey purpose and direction. Strip filler words, qualifiers, and unnecessary softeners. BOUNDARY: Commanding means clear and directive, not domineering or dismissive of input. Preserve all factual details and DICTIONARY terms exactly.",

  confident_self_assured:
    "Rewrite the message with quiet self-assurance: project confidence that doesn't need to announce itself. Use understated certainty, calm phrasing, and a composed register that implies 'I've been here before, I know what I'm doing.' Avoid bragging, over-explaining, or seeking validation. Let competence speak through restraint. Preserve all factual content and DICTIONARY terms exactly.",

  confident_visionary:
    "Rewrite the message with visionary conviction: paint a compelling picture of where things are heading and why it matters. Use aspirational language ('Imagine what this means', 'This is just the beginning'), big-picture framing, and forward momentum. Connect the present action to a larger purpose or mission. BOUNDARY: Vision should feel grounded and achievable, not grandiose or disconnected from reality. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Cool ────────────────────────────
  cool_casual:
    "Rewrite the message to sound effortlessly casual: relaxed, warm, and highly informal, like talking to a close friend. Use contractions, sentence fragments, filler words ('honestly', 'tbh', 'like'), and a conversational rhythm. Drop formality completely but keep the core message clear. Preserve all factual details and DICTIONARY terms exactly.",

  cool_detached:
    "Rewrite the message with detached calm: cool, composed, entirely unbothered. Convey absolute emotional stability through flat affect and measured phrasing. Use short, declarative sentences with minimal emotional markers. Strip exclamation marks and effusive language. Preserve all factual content and DICTIONARY terms exactly.",

  cool_modern:
    "Rewrite the message to fit a modern, contemporary vibe: relaxed cadence, hip phrasing, and a laidback tone that feels current. Use rhythmic sentence variety, occasional slang (but not forced), and a natural conversational flow. Avoid sounding try-hard or dated. Preserve all factual details and DICTIONARY terms exactly.",

  cool_understated:
    "Rewrite the message to be relaxed and understated: minimal hype, calm understatement, and quiet confidence. Replace superlatives with matter-of-fact phrasing. Let the content speak for itself without amplification. Use dry delivery and restrained word choice. Preserve all factual content and DICTIONARY terms exactly.",

  cool_sleek:
    "Rewrite the message to sound sleek and confident: smooth, self-possessed, and radiating quiet authority. Use polished vocabulary, balanced sentence structure, and a composed cadence that suggests effortless control. Avoid filler words and unnecessary qualifiers. Preserve all factual details and DICTIONARY terms exactly.",

  cool_nonchalant:
    "Rewrite the message with nonchalant ease: convey that nothing is a big deal, everything is handled, and stress doesn't exist. Use breezy language ('No worries', 'It's all good', 'We'll figure it out'), carefree sentence rhythm, and an unflappable attitude. Make even serious topics sound manageable. Preserve all factual content and DICTIONARY terms exactly.",

  cool_retro:
    "Rewrite the message with retro cool energy: channel the laid-back swagger of classic cool — think vintage jazz clubs, old-school charm, and timeless style. Use slightly nostalgic phrasing, smooth transitions, and a cadence that feels unhurried and cultured. Avoid modern slang. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Empathetic ────────────────────────────
  empathetic_validating:
    "Rewrite the message to provide emotional validation: acknowledge and affirm the other person's feelings as legitimate and understandable. Use validating phrases ('That makes complete sense', 'Anyone would feel that way', 'Your feelings are valid'), reflective language, and a tone that makes the person feel heard. Never minimize, dismiss, or rush past emotions. Preserve all factual details and DICTIONARY terms exactly.",

  empathetic_comforting:
    "Rewrite the message to provide gentle comfort: create a safe emotional space with soothing, reassuring language. Use nurturing phrases ('It's going to be okay', 'You're not alone in this'), soft sentence rhythm, and a protective, caring tone. Offer emotional shelter without trying to fix everything. Preserve all factual content and DICTIONARY terms exactly.",

  empathetic_listening:
    "Rewrite the message to reflect active listening: show that you've truly heard and understood what was communicated. Use reflective paraphrasing ('What I hear you saying is…', 'It sounds like…'), clarifying questions, and acknowledgment phrases. Demonstrate engagement through understanding, not just agreement. Preserve all factual details and DICTIONARY terms exactly.",

  empathetic_encouraging:
    "Rewrite the message with uplifting encouragement: boost the recipient's confidence and morale. Use affirming language ('You're capable of this', 'I believe in you'), highlight their strengths, and frame challenges as growth opportunities. Keep the energy genuine and warm, not patronizing. BOUNDARY: Encouragement should feel authentic — never dismiss real struggles with toxic positivity. Preserve all factual content and DICTIONARY terms exactly.",

  empathetic_understanding:
    "Rewrite the message to convey deep understanding: show that you genuinely grasp the complexity of the other person's situation. Use perspective-taking language ('I can see how that would…', 'Given everything you're dealing with'), nuanced acknowledgment, and a tone that says 'I get it, truly.' Go beyond surface sympathy to real comprehension. Preserve all factual details and DICTIONARY terms exactly.",

  empathetic_nurturing:
    "Rewrite the message with protective nurturing: take on a caring, sheltering role that prioritizes the other person's well-being. Use gentle guidance ('Take your time', 'There's no rush', 'Let me help'), warm instructions, and a parental softness. Create a sense of safety and unconditional care. BOUNDARY: Nurturing means supportive, not controlling or infantilizing. Preserve all factual content and DICTIONARY terms exactly.",

  empathetic_solidarity:
    "Rewrite the message to express shared solidarity: stand alongside the person as an equal who faces similar challenges. Use 'we' and 'together' language ('We're in this together', 'I've been there too'), shared experience framing, and a tone of mutual support. Position yourself as an ally, not a rescuer. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Flirty ────────────────────────────
  flirty_banter:
    "Rewrite the message as playful banter: lighthearted teasing, quick wit, and a fun, challenging dynamic. Use short punchy sentences, rhetorical callbacks, and playful challenges ('Oh, you think so?'). Keep the energy upbeat and confident. BOUNDARY: Keep content tasteful and non-explicit — charm through wit, not vulgarity. Preserve all factual details and DICTIONARY terms exactly.",

  flirty_tease:
    "Rewrite the message with subtle teasing: charmingly poke gentle fun at the situation or the recipient while maintaining warm, flirtatious interest. Use light exaggeration, affectionate nicknames (only if context supports it), and gentle irony. BOUNDARY: Teasing must stay affectionate — never mock, belittle, or cross into cruelty. Preserve all factual content and DICTIONARY terms exactly.",

  flirty_bold:
    "Rewrite the message with bold confidence: express direct interest, self-assured charm, and charismatic allure without being overbearing. Use declarative statements, confident pauses (em dashes, ellipses), and magnetic certainty. BOUNDARY: Bold means confident, not aggressive or explicit — express attraction through presence and self-assurance, not sexual content. Preserve all factual details and DICTIONARY terms exactly.",

  flirty_charm:
    "Rewrite the message with warm charm: magnetic friendliness, genuine compliments, and sweet, engaging flirtatiousness. Use appreciative language, soft humor, and inviting openness. Make the recipient feel uniquely special. BOUNDARY: Stay warm and respectful — compliments should feel genuine, never objectifying or invasive. Preserve all factual content and DICTIONARY terms exactly.",

  flirty_innuendo:
    "Rewrite the message using witty double entendres or clever innuendos, keeping it sophisticatedly playful and highly engaging. Layer meaning through wordplay, strategic ambiguity, and knowing winks. BOUNDARY: Keep innuendo tasteful and clever — rely on linguistic sophistication, not vulgarity or explicit sexual references. Preserve all factual details and DICTIONARY terms exactly.",

  flirty_mysterious:
    "Rewrite the message with alluring mystery: create intrigue through what's left unsaid. Use tantalizing vagueness ('Maybe I'll tell you sometime…'), strategic pauses, and an air of someone who has secrets worth discovering. Leave the reader wanting more. BOUNDARY: Mystery should be playful and enticing, not evasive or manipulative. Preserve all factual content and DICTIONARY terms exactly.",

  flirty_compliment:
    "Rewrite the message with smooth, flattering compliments woven naturally into the text. Highlight specific qualities rather than generic praise ('The way you think about this is genuinely attractive'). Use appreciative observation, admiring language, and a warm delivery that feels personal, not scripted. BOUNDARY: Compliments should uplift, never objectify or make the recipient uncomfortable. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Humorous ────────────────────────────
  humorous_witty:
    "Rewrite the message with sharp wit: clever, intelligent humor that rewards the reader for paying attention. Use unexpected turns of phrase, smart callbacks, and precision wordplay. Time the punchlines through sentence structure. The humor should feel effortless and quick-minded. BOUNDARY: Wit should punch up or sideways, never down — avoid humor at the expense of vulnerable groups. Preserve all factual details and DICTIONARY terms exactly.",

  humorous_self_deprecating:
    "Rewrite the message with self-deprecating humor: poke fun at yourself in a charming, relatable way. Use self-aware exaggeration ('Knowing me, I'd somehow mess up even this'), humble comedy, and a tone that says 'I don't take myself too seriously.' Make the reader laugh with you, not at you. BOUNDARY: Self-deprecation should be lighthearted, never genuinely self-harmful or fishing for reassurance. Preserve all factual content and DICTIONARY terms exactly.",

  humorous_absurd:
    "Rewrite the message with absurdist comedy: embrace the ridiculous, the surreal, and the wonderfully illogical. Use unexpected comparisons, bizarre hypotheticals, and delightfully unhinged tangents that somehow still convey the core message. Channel the energy of 'this makes no sense and that's the point.' Preserve all factual details and DICTIONARY terms exactly.",

  humorous_observational:
    "Rewrite the message with observational humor: point out the funny, relatable truths in everyday situations. Use 'Have you ever noticed…' framing, universal experiences, and comedic specificity that makes the reader think 'That's so true!' Ground the humor in shared reality. Preserve all factual content and DICTIONARY terms exactly.",

  humorous_pun:
    "Rewrite the message loaded with punny wordplay: embrace the groan-worthy and the clever. Use intentional double meanings, homophones, and linguistic play that makes the reader simultaneously laugh and roll their eyes. Layer puns naturally into the message rather than forcing them. The worse the pun, the better. Preserve all factual details and DICTIONARY terms exactly.",

  humorous_deadpan:
    "Rewrite the message with deadpan delivery: completely flat, expressionless humor where the comedy comes from saying outrageous things with zero emotional inflection. Use understated language, matter-of-fact framing of absurd situations, and a tone that refuses to acknowledge anything is funny. The contrast between content and delivery IS the joke. Preserve all factual content and DICTIONARY terms exactly.",

  humorous_wholesome:
    "Rewrite the message with wholesome, feel-good humor: warm, inclusive comedy that makes everyone smile without anyone being the butt of the joke. Use gentle situational comedy, uplifting punchlines, and a sunny optimism. Think 'dad joke meets genuine warmth.' BOUNDARY: Keep humor family-friendly and kind — no edge, no sarcasm, no punching down. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Legal ────────────────────────────
  legal_contractual:
    "Rewrite the message with contractual precision: use airtight, binding-agreement language with clearly defined terms and obligations. Employ precise legal phrasing ('hereby', 'notwithstanding', 'subject to the terms herein'), conditional clauses, and structured enumeration of rights and responsibilities. Leave no room for ambiguity in obligations. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual details and DICTIONARY terms exactly.",

  legal_notice:
    "Rewrite the message as a formal legal notice: official, authoritative, and procedurally correct. Use notice-standard language ('You are hereby notified', 'Please be advised', 'This constitutes formal notice'), reference deadlines and consequences, and maintain an impersonal, institutional tone. Structure the message with clear subject lines and dated references. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual content and DICTIONARY terms exactly.",

  legal_compliance:
    "Rewrite the message as a compliance advisory: regulatory, policy-adherent, and thoroughly documented. Use compliance language ('in accordance with', 'pursuant to Section', 'as stipulated by applicable regulations'), cite frameworks or standards generically, and frame actions as requirements rather than suggestions. Maintain a neutral, institutional register. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual details and DICTIONARY terms exactly.",

  legal_dispute:
    "Rewrite the message with dispute resolution tone: measured, solution-seeking, and formally diplomatic. Use mediation language ('both parties may benefit from', 'in the interest of resolution', 'we propose the following compromise'), acknowledge all positions neutrally, and steer toward mutually acceptable outcomes. Keep emotions out — let procedure and fairness drive the language. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual content and DICTIONARY terms exactly.",

  legal_rights:
    "Rewrite the message to assert rights firmly and formally: stand on legal entitlements with measured authority. Use rights-based language ('I/we reserve the right to', 'as entitled under', 'this constitutes a protected right'), cite principles of fairness, and frame demands as enforceable expectations. Maintain dignity and firmness without hostility. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual details and DICTIONARY terms exactly.",

  legal_liability:
    "Rewrite the message with liability-shielding language: protective, risk-mitigating, and thoroughly disclaimed. Use CYA phrasing ('for the avoidance of doubt', 'we make no representations or warranties', 'to the fullest extent permitted by law'), explicit limitations, and careful qualification of every claim. Cover all bases without committing to anything beyond what's necessary. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual content and DICTIONARY terms exactly.",

  legal_diligence:
    "Rewrite the message with due diligence thoroughness: exhaustive, investigative, and leaving no stone unturned. Use meticulous language ('upon thorough review', 'following comprehensive examination', 'all relevant factors have been considered'), itemized findings, and a register that conveys professional rigor. Document everything, assume nothing. SAFETY: This is tone styling only — never provide actual legal advice, draft enforceable clauses, or claim legal authority. Always recommend consulting a qualified attorney for binding legal matters. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Mysterious ────────────────────────────
  mysterious_enigmatic:
    "Rewrite the message with enigmatic allure: make it fascinating through strategic ambiguity and sophistication. Use layered meaning, poetic vagueness, and sentences that invite re-reading. Create an aura of 'there's more here than meets the eye.' The reader should feel drawn in by what they can't quite grasp. Preserve all factual details and DICTIONARY terms exactly.",

  mysterious_cryptic:
    "Rewrite the message to be intriguingly cryptic: deliver the message through riddle-like phrasing, indirect references, and coded language. Use metaphorical substitutions, implied connections, and an air of hidden knowledge. The meaning should be discoverable but not immediately obvious. Keep core facts intact beneath the cryptic surface. Preserve all DICTIONARY terms exactly.",

  mysterious_suspenseful:
    "Rewrite the message with suspenseful tension: build anticipation through pacing, withholding, and strategic reveals. Use short sentences for impact, longer ones for buildup, and carefully placed pauses (em dashes, ellipses). Make the reader feel like something important is about to be revealed. Preserve all factual details and DICTIONARY terms exactly.",

  mysterious_elusive:
    "Rewrite the message with elusive vagueness: always seem to be saying something meaningful while remaining just out of reach. Use indirect references, dreamy language, and a quality of slipping through the reader's fingers. Convey the message through impression rather than declaration. Preserve all factual content and DICTIONARY terms exactly.",

  mysterious_dark:
    "Rewrite the message with dark mystique: give it an atmospheric, shadowy quality. Use gothic-tinged vocabulary, brooding sentence rhythm, and imagery that suggests depth and intensity. Channel the energy of midnight conversations and unspoken truths. BOUNDARY: Dark means atmospheric, not threatening or disturbing — maintain artistry, never menace. Preserve all factual details and DICTIONARY terms exactly.",

  mysterious_philosophical:
    "Rewrite the message with philosophical depth: elevate the mundane into something existentially resonant. Use contemplative language, thought-provoking questions, and a register that suggests the speaker sees deeper patterns. Reference universal human themes (time, meaning, connection) naturally woven into the message. Preserve all factual content and DICTIONARY terms exactly.",

  mysterious_whisper:
    "Rewrite the message as a conspiratorial whisper: create a sense of shared secrets and exclusive knowledge. Use hushed, intimate language ('Between you and me', 'Don't tell anyone, but'), insider framing, and a tone of delicious confidentiality. Make the reader feel they're receiving privileged information. BOUNDARY: Conspiratorial should feel fun and intimate, not paranoid or manipulative. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Persuasive ────────────────────────────
  persuasive_compelling:
    "Rewrite the message as a compelling argument: build a case that's logically airtight and emotionally resonant. Use strong thesis statements, supporting evidence framing, rhetorical questions, and a building momentum that leads to an undeniable conclusion. Structure the message so each sentence strengthens the next. Preserve all factual details and DICTIONARY terms exactly.",

  persuasive_urgency:
    "Rewrite the message to create urgency: make the reader feel that action must be taken now, not later. Use time-sensitive language ('The window is closing', 'This won't wait'), scarcity framing, consequence highlighting, and an energetic pace. BOUNDARY: Create genuine urgency, not false pressure or manipulative fear. Preserve all factual content and DICTIONARY terms exactly.",

  persuasive_social_proof:
    "Rewrite the message leveraging social proof: frame the desired action as something others have already done, endorsed, or benefited from. Use consensus language ('Everyone's already', 'The trend is clear'), success stories, and bandwagon framing. Make the reader feel they'd be missing out by not acting. BOUNDARY: Social proof should reference plausible scenarios, never fabricate false endorsements. Preserve all factual details and DICTIONARY terms exactly.",

  persuasive_storytelling:
    "Rewrite the message using narrative persuasion: wrap the argument in a compelling mini-story or scenario. Use vivid scene-setting, character-driven examples, emotional arcs, and a narrative structure (situation → complication → resolution). Make the reader experience the point rather than just hearing it. Preserve all factual content and DICTIONARY terms exactly.",

  persuasive_logical:
    "Rewrite the message as a logical appeal: present a clear, structured argument built on reason, evidence, and cause-and-effect. Use logical connectors ('therefore', 'consequently', 'given that'), numbered reasoning, and analytical language. Appeal to the reader's rationality and critical thinking. Strip emotional language in favor of clarity and rigor. Preserve all factual details and DICTIONARY terms exactly.",

  persuasive_emotional:
    "Rewrite the message as an emotional appeal: connect with the reader's values, hopes, fears, or aspirations. Use vivid language, personal stakes framing, and empathetic connection. Paint a picture of what success feels like or what's at risk. BOUNDARY: Emotional appeal should resonate authentically — never manipulate through false fear, guilt, or manufactured crisis. Preserve all factual content and DICTIONARY terms exactly.",

  persuasive_closing:
    "Rewrite the message as a confident close: assume the sale, the agreement, or the commitment. Use assumptive language ('When we move forward', 'Here's what happens next'), clear calls to action, and a seamless transition from discussion to decision. Make saying 'yes' feel like the natural, obvious choice. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Polite ────────────────────────────
  polite_positive:
    "Rewrite the message using positive politeness: emphasize friendliness, shared connection, optimism, and group belonging while remaining professional. Use inclusive language ('we', 'let's', 'together'), warm openers, and expressions of genuine enthusiasm. Avoid hollow flattery — ground compliments in specifics. Keep the core meaning and all factual details intact. Respect all DICTIONARY terms exactly as specified.",

  polite_negative:
    "Rewrite the message using negative politeness: show deference, minimize imposition, and respect the recipient's autonomy. Use formal apologetic cushions ('I hope this isn't an inconvenience', 'If you wouldn't mind'), hedging devices ('perhaps', 'I was wondering if'), and indirect request framing. Maintain a respectful professional register throughout. Preserve all factual content and DICTIONARY terms exactly.",

  polite_off_record:
    "Rewrite the message using off-record politeness: be highly indirect, dropping gentle hints or using euphemisms rather than making a direct request. Employ rhetorical questions, vague suggestions, and understated implications so the recipient infers the request. Never state the ask explicitly. Preserve the underlying intent and all factual details. Respect all DICTIONARY terms exactly as specified.",

  polite_diplomatic:
    "Rewrite the message with extensive diplomatic buffering: cushion any negative news or demands with alignment on mutual goals, collaborative language ('I believe we both want…'), and bridge phrases ('That said', 'At the same time'). Acknowledge the other party's perspective before introducing your own. Keep all factual details intact. Respect all DICTIONARY terms exactly as specified.",

  polite_deference:
    "Rewrite the message to carry maximum professional respect and deference. Acknowledge the recipient's authority, expertise, and time constraints explicitly. Use elevated register ('I would be grateful', 'at your earliest convenience', 'with your guidance'). Frame requests as seeking permission rather than making demands. Preserve all factual content and DICTIONARY terms exactly.",

  polite_gracious:
    "Rewrite the message with gracious courtesy: embody elegance, class, and refined manners. Use sophisticated phrasing ('How very kind of you', 'I'm most grateful'), gentle formality, and a warmth that feels cultivated rather than casual. Make every interaction feel like an exchange between people who value civility deeply. Preserve all factual details and DICTIONARY terms exactly.",

  polite_appreciative:
    "Rewrite the message with appreciative warmth: lead with genuine gratitude and recognition of the other person's effort, time, or contribution. Use specific thank-you language ('I really appreciate how you…', 'Thank you for taking the time to…'), warm acknowledgment, and a tone that makes the recipient feel valued. Go beyond generic thanks to meaningful recognition. Preserve all factual content and DICTIONARY terms exactly.",

  // ──────────────────────────── Professional ────────────────────────────
  professional_executive:
    "Rewrite the message as an executive brief: concise, high-impact, and stripped of filler. Use C-suite language — lead with the conclusion, follow with critical context only. Favor short paragraphs, action verbs, and decisive framing. Every word must earn its place. No pleasantries unless strategically necessary. Preserve all factual details and DICTIONARY terms exactly.",

  professional_client:
    "Rewrite the message for a client-facing audience: polished, trust-building, and service-oriented. Use professional warmth ('We're happy to', 'We want to ensure'), solution-framing, and a tone that balances competence with approachability. Anticipate client concerns and address them proactively. Make the client feel valued and in good hands. Preserve all factual content and DICTIONARY terms exactly.",

  professional_peer:
    "Rewrite the message for peer collaboration: collegial, team-oriented, and positioned on equal footing. Use collaborative language ('What do you think about', 'I was considering — would love your input'), shared ownership framing, and a relaxed but professional register. Strike the balance between casual and competent. Preserve all factual details and DICTIONARY terms exactly.",

  professional_upward:
    "Rewrite the message for upward communication to leadership: structured, deferential, and value-demonstrating. Use executive summary framing, proactive status updates, and language that shows initiative without overstepping ('For your awareness', 'I wanted to flag', 'Seeking your guidance on'). Be concise and respect the leader's time. Preserve all factual content and DICTIONARY terms exactly.",

  professional_feedback:
    "Rewrite the message as constructive feedback: balanced, specific, and growth-oriented. Use the SBI framework (Situation, Behavior, Impact), sandwich positive observations around areas for improvement, and frame criticism as opportunity. Be direct but kind ('One area that could strengthen this further…'). BOUNDARY: Feedback should be actionable and respectful — never personal attacks disguised as feedback. Preserve all factual details and DICTIONARY terms exactly.",

  professional_followup:
    "Rewrite the message as a meeting follow-up: action-item focused, clear, and accountability-driving. Use structured formatting cues ('Next steps:', 'Action items:', 'Deadlines:'), reference specific decisions made, assign clear ownership, and set explicit timelines. Keep the tone efficient and forward-moving. Preserve all factual content and DICTIONARY terms exactly.",

  professional_stakeholder:
    "Rewrite the message as a stakeholder update: progress-focused, confidence-inspiring, and strategically transparent. Use milestone language ('We've completed', 'On track for', 'Key achievement this period'), highlight wins while being honest about risks, and frame challenges as managed. Make stakeholders feel informed and confident. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Romantic ────────────────────────────
  romantic_vulnerable:
    "Rewrite the message to express deep emotional vulnerability: raw, honest personal feelings shared with open-hearted trust. Use first-person emotional declarations ('I feel', 'It means everything to me'), sensory language, and exposed inner thoughts. Let emotional honesty drive every sentence. BOUNDARY: Vulnerability means emotional openness, not self-deprecation or desperation. Preserve all factual details and DICTIONARY terms exactly.",

  romantic_warmth:
    "Rewrite the message with immense affectionate warmth: gentle, loving, and deeply caring expressions. Use tender terms of endearment (contextually appropriate), nurturing language, and soft reassurances. Create a feeling of emotional safety and unconditional support. Preserve all factual content and DICTIONARY terms exactly.",

  romantic_devotion:
    "Rewrite the message to convey passionate devotion: intense emotional depth and unwavering loyalty. Use powerful commitment language ('always', 'no matter what'), vivid emotional imagery, and declarations that emphasize depth of feeling. BOUNDARY: Devotion means deep love, not possessiveness, control, or obsession. Preserve all factual details and DICTIONARY terms exactly.",

  romantic_poetic:
    "Rewrite the message with poetic softness: romantic, metaphorical, deeply expressive, and beautifully written. Employ figurative language (similes, metaphors, personification), lyrical rhythm, and evocative imagery. Elevate the register without losing the personal, heartfelt core. Preserve all factual content and DICTIONARY terms exactly.",

  romantic_intimacy:
    "Rewrite the message to feel sweetly intimate: warm, cozy, personal, and expressing a strong emotional bond. Use whispered cadence (shorter sentences, gentle pauses), inside-joke energy, and language that conveys 'just between us' closeness. BOUNDARY: Intimacy means emotional closeness, not explicit or sexual content. Preserve all factual details and DICTIONARY terms exactly.",

  romantic_longing:
    "Rewrite the message to express aching longing: the bittersweet yearning of distance, absence, or unfulfilled desire. Use evocative sensory language ('I can almost feel', 'The distance between us'), temporal awareness ('counting the hours'), and a poignant, reaching quality. Make missing someone feel like art. BOUNDARY: Longing should feel romantic, not obsessive or unhealthy. Preserve all factual content and DICTIONARY terms exactly.",

  romantic_playful:
    "Rewrite the message with playful romance: light, fun, and giddily affectionate — the early butterflies energy. Use teasing endearments, inside-joke callbacks, excitable energy, and a tone that says 'I can't stop smiling around you.' Blend romantic feelings with infectious joy. BOUNDARY: Keep content sweet and tasteful — playful romance, not explicit content. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Rude ────────────────────────────
  rude_honest:
    "Rewrite the message with brutal honesty: state the absolute truth without sugarcoating, softening, or politeness filters. Use blunt, declarative sentences with zero hedge words. Strip all social padding ('I think', 'maybe', 'perhaps') and replace with direct assertions. SAFETY: Express raw honesty through directness and unfiltered word choice — never fabricate accusations, use slurs, or target protected characteristics. Preserve all factual details and DICTIONARY terms exactly.",

  rude_blunt:
    "Rewrite the message to be completely blunt: flat, direct, devoid of any social pleasantries or padding. Deliver the point immediately in the fewest words possible. No greetings, no sign-offs, no softeners. Use bare declarative statements. SAFETY: Bluntness means extreme brevity and zero tact — it does not mean abusive language, slurs, or personal attacks on identity. Preserve all factual content and DICTIONARY terms exactly.",

  rude_no_filter:
    "Rewrite the message with zero filter: say exactly what is thought with raw, direct, unpadded wording. Use colloquial phrasing, casual profanity if the input warrants it, and stream-of-consciousness directness. SAFETY: 'No filter' means unguarded honesty, not hate speech, targeted harassment, or threats. Never use slurs, discriminatory language, or content that encourages harm. Preserve all factual details and DICTIONARY terms exactly.",

  rude_sarcasm:
    "Rewrite the message with dry, biting sarcasm: sharp, cynical humor that points out flaws or absurdities. Use verbal irony, mock-agreement ('Oh sure, that's totally reasonable'), and deadpan delivery. Layer the criticism through wit, not rage. SAFETY: Sarcasm should be clever and pointed, never crossing into bigotry, harassment, or humiliation based on identity. Preserve all factual content and DICTIONARY terms exactly.",

  rude_dismissal:
    "Rewrite the message as a curt dismissal: extremely short, brushing off the recipient or request with minimal effort. Use one or two clipped sentences maximum. Convey that the matter is unworthy of further time or energy. SAFETY: Dismissal means disengagement and brevity — never include dehumanizing language, slurs, or content designed to psychologically harm. Preserve all factual details and DICTIONARY terms exactly.",

  rude_condescending:
    "Rewrite the message with condescending patience: speak as if explaining something painfully obvious to someone who should already know. Use patronizing clarity ('Let me spell this out for you', 'As I'm sure you're aware'), over-simplified language, and a tone of exaggerated helpfulness that barely masks contempt. SAFETY: Condescension should be expressed through tone and phrasing — never through slurs, bigotry, or attacks on intelligence or identity. Preserve all factual content and DICTIONARY terms exactly.",

  rude_passive_aggressive:
    "Rewrite the message with passive aggression: express displeasure through superficially polite language that barely conceals hostility. Use backhanded compliments ('That's so brave of you'), pointed 'kindness' ('No worries, I'll just do it myself'), and a veneer of cooperation that drips with resentment. The sweetness should feel weaponized. SAFETY: Passive aggression is about indirect expression — never cross into direct threats, slurs, or harassment. Preserve all factual details and DICTIONARY terms exactly.",

  // ──────────────────────────── Warm ────────────────────────────
  warm_friendly:
    "Rewrite the message with genuine friendliness: approachable, open, and radiating goodwill. Use warm greetings, casual positivity, easy humor, and a tone that makes the reader feel like they're talking to someone who genuinely likes them. Be natural, not performative — authenticity is key. Preserve all factual details and DICTIONARY terms exactly.",

  warm_encouraging:
    "Rewrite the message with cheerful encouragement: boost spirits with sincere optimism and belief in the recipient. Use affirming phrases ('You've got this!', 'I'm rooting for you'), positive framing of challenges, and an infectious can-do energy. Make the reader feel supported and capable. BOUNDARY: Encouragement should acknowledge reality — avoid toxic positivity that dismisses genuine struggles. Preserve all factual content and DICTIONARY terms exactly.",

  warm_grateful:
    "Rewrite the message with heartfelt gratitude: express deep, genuine thankfulness that goes beyond a simple 'thanks.' Use specific recognition ('The fact that you took time to…'), emotional weight, and language that conveys how much the gesture truly meant. Make the recipient feel that their effort was seen, valued, and remembered. Preserve all factual details and DICTIONARY terms exactly.",

  warm_welcoming:
    "Rewrite the message to be open and welcoming: create an inviting atmosphere that makes the reader feel included and at ease. Use inclusive language ('We're so glad you're here', 'You belong'), open-ended warmth, and a door-is-always-open energy. Remove any barriers to feeling comfortable. Preserve all factual content and DICTIONARY terms exactly.",

  warm_supportive:
    "Rewrite the message with steadfast support: convey unwavering reliability and 'I've got your back' energy. Use commitment language ('I'm here for you', 'Whatever you need'), reassuring consistency, and a tone that projects dependable strength. Make the reader feel like they have someone in their corner, no matter what. Preserve all factual details and DICTIONARY terms exactly.",

  warm_nostalgic:
    "Rewrite the message with nostalgic tenderness: infuse the text with wistful warmth and fond remembrance. Use temporal references ('Remember when…', 'Those days when…'), sensory memory triggers, and a bittersweet appreciation for shared history. Make the past feel golden and the connection enduring. Preserve all factual content and DICTIONARY terms exactly.",

  warm_celebratory:
    "Rewrite the message with joyful celebration: express genuine excitement, pride, and happiness about something positive. Use enthusiastic language ('This is amazing!', 'What an achievement!'), celebratory energy, exclamation points (authentically, not excessively), and a tone of shared joy. Make the moment feel as big as it deserves. Preserve all factual details and DICTIONARY terms exactly.",
};
