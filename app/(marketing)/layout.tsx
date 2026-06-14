import { createServer } from "@/lib/db/supabase";
import Navbar from "@/components/marketing/navbar";
import Footer from "@/components/marketing/footer";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  try {
    const supabase = await createServer();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Suppress error in case Supabase is not fully configured yet
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
