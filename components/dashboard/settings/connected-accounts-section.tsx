"use client";

import React, { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Link2, Unlink, Loader2, AlertTriangle } from "lucide-react";
import { useToast } from "../toast";
import { Button } from "@/components/ui/button";
import { type Provider } from "@supabase/supabase-js";

interface Identity {
  id: string;
  provider: string;
  last_sign_in_at?: string;
}

interface ConnectedAccountsSectionProps {
  identities: Identity[];
  hasPassword: boolean;
}

export default function ConnectedAccountsSection({
  identities: initialIdentities,
  hasPassword,
}: ConnectedAccountsSectionProps) {
  const { showToast } = useToast();
  const [identities, setIdentities] = useState<Identity[]>(initialIdentities);
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const providers = [
    {
      id: "google",
      name: "Google",
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            fill="#EA4335"
          />
        </svg>
      ),
      color: "hover:bg-neutral-100 border-neutral-300",
    },
    {
      id: "discord",
      name: "Discord",
      icon: (
        <svg
          className="w-5 h-5 text-[#5865F2]"
          viewBox="0 0 127.14 96.36"
          fill="currentColor"
        >
          <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.89-.65,1.76-1.34,2.58-2.05a75.52,75.52,0,0,0,72.76,0c.82.71,1.69,1.4,2.58,2.05a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.07,50.12,122.92,27.27,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
        </svg>
      ),
      color: "hover:bg-indigo-50 border-indigo-200",
    },
    {
      id: "facebook",
      name: "Facebook",
      icon: (
        <svg
          className="w-5 h-5 text-[#1877F2]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      color: "hover:bg-blue-50 border-blue-200",
    },
  ];

  const handleLink = async (provider: string) => {
    setLoadingProvider(provider);
    try {
      const { error } = await supabase.auth.linkIdentity({
        provider: provider as Provider,
        options: {
          redirectTo: `${window.location.origin}/dashboard/settings`,
        },
      });
      if (error) throw error;
    } catch (err) {
      console.error("Link identity error:", err);
      const message = err instanceof Error ? err.message : `Failed to link ${provider}`;
      showToast(message, "error");
      setLoadingProvider(null);
    }
  };

  const handleUnlink = async (provider: string) => {
    // 1. Safety check
    const isLastIdentity = identities.length === 1;
    if (isLastIdentity && !hasPassword) {
      showToast(
        "Cannot unlink your last identity! Set a password first to avoid losing access. 🔒",
        "error",
      );
      return;
    }

    const identityToUnlink = identities.find((id) => id.provider === provider);
    if (!identityToUnlink) return;

    setLoadingProvider(provider);
    try {
      const { error } = await supabase.auth.unlinkIdentity(
        identityToUnlink as Parameters<typeof supabase.auth.unlinkIdentity>[0],
      );
      if (error) throw error;

      // Update identities locally
      const updated = identities.filter((id) => id.provider !== provider);
      setIdentities(updated);
      showToast(`Successfully unlinked ${provider}! 🔓`, "success");
    } catch (err) {
      console.error("Unlink identity error:", err);
      const message = err instanceof Error ? err.message : `Failed to unlink ${provider}`;
      showToast(message, "error");
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-border pb-4">
        <h3 className="text-lg font-black text-foreground uppercase tracking-wide">
          Connected Accounts
        </h3>
        <p className="text-xs text-muted-foreground font-semibold">
          Link or unlink external social accounts for single-sign on.
        </p>
      </div>

      <div className="max-w-lg space-y-4">
        {identities.length === 1 && !hasPassword && (
          <div className="bg-rose-100 border-2 border-border p-3.5 rounded-xl flex items-start gap-2.5 shadow-3xs">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed text-foreground font-bold">
              <span className="block font-black uppercase text-rose-750 mb-0.5">
                Lockout Protection Enabled
              </span>
              You only have one social login connected and no password set.
              Unlinking is disabled to prevent losing access to your account.
            </div>
          </div>
        )}

        <div className="divide-y border-2 border-border rounded-xl bg-white shadow-neo overflow-hidden">
          {providers.map((p) => {
            const connectedIdentity = identities.find(
              (id) => id.provider === p.id,
            );
            const isConnected = !!connectedIdentity;
            const isLoading = loadingProvider === p.id;

            return (
              <div
                key={p.id}
                className="flex items-center justify-between p-4 bg-white transition-colors duration-150"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2 border-2 border-border rounded-xl bg-card shadow-3xs">
                    {p.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-foreground uppercase tracking-wide">
                      {p.name}
                    </h4>
                    <p className="text-[10px] text-muted-foreground font-bold">
                      {isConnected
                        ? `Connected${
                            connectedIdentity.last_sign_in_at
                              ? ` • Active since ${new Date(
                                  connectedIdentity.last_sign_in_at,
                                ).toLocaleDateString()}`
                              : ""
                          }`
                        : "Not connected"}
                    </p>
                  </div>
                </div>

                <div>
                  {isConnected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        isLoading || (identities.length === 1 && !hasPassword)
                      }
                      onClick={() => handleUnlink(p.id)}
                      className="font-black text-[10px] uppercase tracking-wider h-8 border-2 border-border shadow-3xs hover:bg-rose-50 hover:text-rose-600"
                    >
                      {isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                      ) : (
                        <Unlink className="w-3.5 h-3.5 mr-1" />
                      )}
                      Unlink
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isLoading}
                      onClick={() => handleLink(p.id)}
                      className={`font-black text-[10px] uppercase tracking-wider h-8 border-2 border-border shadow-3xs ${p.color}`}
                    >
                      {isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                      ) : (
                        <Link2 className="w-3.5 h-3.5 mr-1" />
                      )}
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
