import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const [_, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = useLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("pilo_token", data.token);
        setLocation("/account");
      }
    }
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    login.mutate({ data: { email, password } });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <Link href="/" className="font-mono text-2xl font-bold tracking-tighter mb-8 cursor-pointer hover:opacity-80">
        PILO
      </Link>
      
      <Card className="w-full max-w-md border-white/10 bg-neutral-950">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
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
                className="bg-neutral-900 border-neutral-800"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full" 
              disabled={login.isPending || !email || !password}
            >
              {login.isPending ? <Loader2 className="animate-spin mr-2" /> : null}
              Sign In
            </Button>
            {login.isError && (
              <p className="text-sm text-destructive text-center mt-2">
                Invalid email or password.
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
