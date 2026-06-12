import { createServer } from "@/lib/supabase";
import { redirect } from "next/navigation";
import Workspace from "../../workspace";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  try {
    const { id } = await params;
    const supabase = await createServer();
    const { data } = await supabase
      .from("conversations")
      .select("title")
      .eq("id", id)
      .single();

    return {
      title: data?.title
        ? `${data.title} - Make Me Sound`
        : "Conversation - Make Me Sound",
      description: "View and continue your translation history.",
    };
  } catch {
    return {
      title: "Conversation - Make Me Sound",
      description: "View and continue your translation history.",
    };
  }
}

export default async function ConversationPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createServer();

  // Validate session
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // Fetch conversation metadata to verify ownership
  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .select("id, user_id")
    .eq("id", id)
    .single();

  if (convError || !conversation || conversation.user_id !== user.id) {
    redirect("/dashboard");
  }

  // Fetch messages inside this conversation
  const { data: messages, error: msgError } = await supabase
    .from("messages")
    .select("id, raw_text, polite_text, tone_setting, created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  if (msgError) {
    console.error("Error fetching message logs:", msgError);
  }

  const displayEmail = user.email || "User";
  const displayName = displayEmail.split("@")[0];
  const capitalizedName = displayName.toLowerCase().startsWith("alap") 
    ? "Alap" 
    : (displayName.charAt(0).toUpperCase() + displayName.slice(1));

  let subscriptionTier = "free";
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier")
    .eq("id", user.id)
    .single();
  if (profile?.subscription_tier) {
    subscriptionTier = profile.subscription_tier;
  }

  return (
    <Workspace
      initialConversationId={id}
      initialMessages={messages ?? undefined}
      userName={capitalizedName}
      subscriptionTier={subscriptionTier}
    />
  );
}
