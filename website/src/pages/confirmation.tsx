import React, { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useGetCheckoutSession, useRegister } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Confirmation() {
  const [_, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const sessionId = searchParams.get("session_id");

  const { data: session, isLoading, isError } = useGetCheckoutSession(sessionId || "", {
    query: {
      enabled: !!sessionId,
      retry: false
    }
  });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  useEffect(() => {
    if (session?.customerEmail) {
      setEmail(session.customerEmail);
    }
  }, [session]);

  const register = useRegister({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("pilo_token", data.token);
        setLocation("/account");
      }
    }
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    register.mutate({ data: { email, password } });
  };

  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Invalid Session</h1>
          <Button variant="outline" onClick={() => setLocation("/")}>Return Home</Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || session?.status !== "complete") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto space-y-4">
          <h1 className="text-2xl font-bold text-destructive">Checkout Incomplete</h1>
          <p className="text-muted-foreground">We couldn't verify your purchase. If you believe this is an error, please contact support.</p>
          <Button variant="outline" onClick={() => setLocation("/")}>Return Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center pt-24 pb-12 px-4 bg-background">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 mb-6">
          <CheckCircle className="h-8 w-8 text-emerald-500" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Order Confirmed</h1>
        <p className="text-xl text-muted-foreground max-w-xl mx-auto">
          Welcome to Pilo. Your starter bundle is being prepared for shipment.
        </p>
      </div>

      <Card className="w-full max-w-md border-white/10 bg-neutral-950">
        <CardHeader>
          <CardTitle>Next Step: Create Your Account</CardTitle>
          <CardDescription>
            Set a password to access your data and connect your device when it arrives.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-neutral-900 border-neutral-800"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="bg-neutral-900 border-neutral-800"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full" 
              disabled={register.isPending || !email || !password}
            >
              {register.isPending ? <Loader2 className="animate-spin mr-2" /> : null}
              Create Account
            </Button>
            {register.isError && (
              <p className="text-sm text-destructive text-center mt-2">
                Registration failed. Please try again.
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
