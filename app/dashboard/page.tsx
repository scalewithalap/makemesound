import { createServer } from "@/lib/supabase";
import Workspace from "./workspace";

export const metadata = {
  title: "Dashboard | Make Me Sound",
  description: "Transform your text drafts into any voice or tone instantly.",
};

export default async function DashboardRootPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  const displayEmail = user?.email || "User";
  const displayName = displayEmail.split("@")[0];
  const capitalizedName = displayName.toLowerCase().startsWith("alap") 
    ? "Alap" 
    : (displayName.charAt(0).toUpperCase() + displayName.slice(1));

  let subscriptionTier = "free";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier")
      .eq("id", user.id)
      .single();
    if (profile?.subscription_tier) {
      subscriptionTier = profile.subscription_tier;
    }
  }

  return <Workspace userName={capitalizedName} subscriptionTier={subscriptionTier} />;
}
