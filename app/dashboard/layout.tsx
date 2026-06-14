import { createServer } from "@/lib/db/supabase";
import { redirect } from "next/navigation";
import { ToastProvider } from "@/components/dashboard/toast";
import DashboardLayoutClient from "@/components/dashboard/layout-client";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch past conversations sorted by created_at desc
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, title, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Fetch profile to display dynamic subscription plan
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, payment_gateway_customer_id, subscription_type")
    .eq("id", user.id)
    .single();

  const tier = profile?.subscription_tier || "free";
  const displayTier = tier.charAt(0).toUpperCase() + tier.slice(1) + " plan";
  const displayEmail = user.email || "User";
  const displayName = displayEmail.split("@")[0];
  const capitalizedName =
    displayName.charAt(0).toUpperCase() + displayName.slice(1);
  const initials = displayName.slice(0, 2).toUpperCase() || "US";

  return (
    <ToastProvider>
      <DashboardLayoutClient
        initials={initials}
        capitalizedName={capitalizedName}
        displayTier={displayTier}
        paymentGatewayCustomerId={profile?.payment_gateway_customer_id}
        tier={tier}
        conversations={conversations || []}
      >
        {children}
      </DashboardLayoutClient>
    </ToastProvider>
  );
}
