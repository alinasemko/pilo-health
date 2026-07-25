import React, { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useGetMe, useGetSubscription, useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, CreditCard, Activity, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Account() {
  const [_, setLocation] = useLocation();

  const { data: me, isLoading: isLoadingMe, isError: isMeError } = useGetMe({
    query: {
      retry: false
    }
  });

  const { data: subData, isLoading: isLoadingSub } = useGetSubscription({
    query: {
      enabled: !!me,
      retry: false
    }
  });

  const logout = useLogout({
    mutation: {
      onSuccess: () => {
        localStorage.removeItem("pilo_token");
        setLocation("/login");
      }
    }
  });

  useEffect(() => {
    if (isMeError) {
      localStorage.removeItem("pilo_token");
      setLocation("/login");
    }
  }, [isMeError, setLocation]);

  if (isLoadingMe) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!me) {
    return null; // Will redirect via useEffect
  }

  const sub = subData?.subscription;
  const memberSince = new Date(me.user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const renewalDate = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : 'N/A';

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-white/5 bg-background">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-mono text-xl font-bold tracking-tighter cursor-pointer">PILO</Link>
          <Button variant="ghost" size="sm" onClick={() => logout.mutate()} disabled={logout.isPending}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Account Overview</h1>
          <p className="text-muted-foreground">Manage your Pilo intelligence subscription and profile.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-8">
            <Card className="border-white/10 bg-neutral-950">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-muted-foreground" />
                  Profile Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1">Email</div>
                  <div className="font-mono">{me.user.email}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1">Member Since</div>
                  <div className="font-mono">{memberSince}</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-neutral-950">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  Pilo App Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  To view your scalp data, open the Pilo app on your mobile device.
                </p>
                <div className="bg-neutral-900 rounded-lg p-4 border border-neutral-800 text-center">
                  <span className="text-sm font-medium">Download the app</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="border-white/10 bg-neutral-950">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                  Subscription
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingSub ? (
                  <div className="py-4 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
                ) : sub ? (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center pb-4 border-b border-neutral-800">
                      <div>
                        <div className="font-medium">Pilo Intelligence</div>
                        <div className="text-sm text-muted-foreground">£7/month</div>
                      </div>
                      <div className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-500">
                        {sub.status === 'active' ? 'Active' : sub.status}
                      </div>
                    </div>
                    
                    {!sub.cancelAtPeriodEnd && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Next billing date</span>
                        <span className="font-mono text-sm">{renewalDate}</span>
                      </div>
                    )}
                    
                    {sub.cancelAtPeriodEnd && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Access ends</span>
                        <span className="font-mono text-sm">{renewalDate}</span>
                      </div>
                    )}

                    <div className="pt-4 text-xs text-muted-foreground">
                      Need to update payment or cancel? Contact <a href="mailto:support@pilo.com" className="text-primary hover:underline">support@pilo.com</a>
                    </div>
                  </div>
                ) : (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    No active subscription found.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
