import React, { useState } from "react";
import { useCreateCheckout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Loader2, ArrowRight, Activity, Cpu, LineChart, ShieldCheck, Microscope, Zap, Smartphone, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const [email, setEmail] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  
  const createCheckout = useCreateCheckout({
    mutation: {
      onSuccess: (data) => {
        window.location.href = data.url;
      }
    }
  });

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    createCheckout.mutate({ data: { email } });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      {/* Navbar */}
      <header className="fixed top-0 z-50 w-full border-b border-white/5 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-mono text-xl font-bold tracking-tighter">PILO</div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground font-medium">
            <a href="#problem" className="hover:text-foreground transition-colors">The Problem</a>
            <a href="#hardware" className="hover:text-foreground transition-colors">Hardware</a>
            <a href="#software" className="hover:text-foreground transition-colors">Software</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Login</Link>
            <Button size="sm" onClick={() => setCheckoutOpen(true)} className="rounded-full px-6">
              Buy Now
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="relative pt-32 pb-24 md:pt-48 md:pb-32 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-background to-background"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
          
          <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="space-y-8 max-w-2xl z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-muted-foreground uppercase tracking-widest">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2"></span>
                The new standard for scalp tracking
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white leading-[1.1]">
                Stop guessing. <br/>
                <span className="text-muted-foreground">Start tracking.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-lg">
                Pilo combines a clinical-grade scalp microscope with advanced data analytics to reveal exactly what's happening with your hair.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="h-14 px-8 text-base rounded-full bg-white text-black hover:bg-neutral-200">
                      Get the Starter Bundle — £59
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md bg-neutral-950 border-neutral-800 text-white">
                    <DialogHeader>
                      <DialogTitle className="text-2xl">Start tracking</DialogTitle>
                      <DialogDescription className="text-neutral-400">
                        Enter your email to proceed to checkout for the Pilo Starter Bundle. Includes device and 3 months app access.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCheckout} className="space-y-6 mt-4">
                      <div className="space-y-2">
                        <Input 
                          type="email" 
                          placeholder="you@example.com" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="bg-neutral-900 border-neutral-800 h-12 text-lg focus-visible:ring-emerald-500"
                        />
                      </div>
                      <Button 
                        type="submit" 
                        disabled={createCheckout.isPending || !email}
                        className="w-full h-12 text-base bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        {createCheckout.isPending ? <Loader2 className="animate-spin mr-2" /> : "Continue to Payment"}
                      </Button>
                      <p className="text-xs text-center text-neutral-500">Secure checkout powered by Stripe.</p>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground font-mono">
                <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-500" /> 30-day returns</div>
                <div className="flex items-center gap-2"><Activity size={16} className="text-emerald-500" /> Data encrypted</div>
              </div>
            </div>
            
            <div className="relative mx-auto w-full max-w-md lg:max-w-none rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-in fade-in slide-in-from-right-8 duration-1000 delay-200">
              <div className="aspect-[4/3] bg-neutral-900 relative">
                <img 
                  src={`${import.meta.env.BASE_URL}images/app-mockup.png`} 
                  alt="Pilo App Interface showing precise analytics"
                  className="absolute inset-0 w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">Follicle Density</div>
                    <div className="text-xs text-emerald-400">+12% from last month</div>
                  </div>
                  <Activity className="text-emerald-500" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Logo Bar */}
        <section className="py-12 border-y border-white/5 bg-black/50">
          <div className="container mx-auto px-4">
            <p className="text-center text-sm font-mono text-muted-foreground mb-8 tracking-widest uppercase">Trusted by methodical optimizers</p>
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-50 grayscale">
              {/* Abstract geometric placeholders for logos */}
              <div className="h-6 w-24 bg-white/20 rounded mask-logo-1"></div>
              <div className="h-6 w-32 bg-white/20 rounded mask-logo-2"></div>
              <div className="h-8 w-24 bg-white/20 rounded mask-logo-3"></div>
              <div className="h-6 w-28 bg-white/20 rounded mask-logo-4"></div>
            </div>
          </div>
        </section>

        {/* 3. The Problem */}
        <section id="problem" className="py-32 bg-background">
          <div className="container mx-auto px-4 max-w-4xl text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">The mirror lies.</h2>
            <div className="space-y-6 text-xl text-muted-foreground leading-relaxed">
              <p>
                Hair grows at roughly half an inch per month. By the time you notice changes in the mirror—whether it's thinning or regrowth—months have passed.
              </p>
              <p className="text-white">
                You cannot optimize what you cannot measure.
              </p>
              <p>
                Pilo changes the feedback loop. By tracking on a microscopic level, you see the subtle indicators of progress weeks before they appear to the naked eye.
              </p>
            </div>
          </div>
        </section>

        {/* 4. The Solution / Device Intro */}
        <section className="py-24 overflow-hidden bg-neutral-950 border-y border-white/5">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="order-2 md:order-1 rounded-2xl overflow-hidden border border-white/10 aspect-square relative group">
                <img 
                  src={`${import.meta.env.BASE_URL}images/hero-device.png`} 
                  alt="The Pilo Device"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl pointer-events-none"></div>
              </div>
              <div className="order-1 md:order-2 space-y-8">
                <div className="inline-flex items-center rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-white border border-white/10">
                  Hardware
                </div>
                <h2 className="text-4xl md:text-5xl font-bold">Clinical clarity in your hand.</h2>
                <p className="text-lg text-muted-foreground">
                  A bespoke 200x magnification lens engineered specifically for scalp topography. It captures the exact diameter of hair shafts and the health of the follicular opening.
                </p>
                <ul className="space-y-4 text-sm text-muted-foreground font-medium">
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500 h-5 w-5" /> 200x optical magnification</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500 h-5 w-5" /> Polarized ring light reduces glare</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500 h-5 w-5" /> Wireless 4K stream to your phone</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500 h-5 w-5" /> Medical-grade polymer construction</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. How it Works (3 Steps) */}
        <section id="hardware" className="py-32 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Three minutes a week.</h2>
              <p className="text-lg text-muted-foreground">A frictionless protocol designed for consistency.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-neutral-950 rounded-2xl p-8 border border-white/5 hover:border-white/20 transition-colors">
                <div className="text-5xl font-mono font-bold text-white/10 mb-6">01</div>
                <h3 className="text-xl font-bold mb-3 text-white">Scan</h3>
                <p className="text-muted-foreground">Glide the Pilo scope over three key zones of your scalp. The app automatically captures the clearest frames.</p>
              </div>
              
              <div className="bg-neutral-950 rounded-2xl p-8 border border-white/5 hover:border-white/20 transition-colors">
                <div className="text-5xl font-mono font-bold text-white/10 mb-6">02</div>
                <h3 className="text-xl font-bold mb-3 text-white">Analyze</h3>
                <p className="text-muted-foreground">Our computer vision models map follicular density, strand thickness, and scalp inflammation instantly.</p>
              </div>
              
              <div className="bg-neutral-950 rounded-2xl p-8 border border-white/5 hover:border-white/20 transition-colors">
                <div className="text-5xl font-mono font-bold text-white/10 mb-6">03</div>
                <h3 className="text-xl font-bold mb-3 text-white">Track</h3>
                <p className="text-muted-foreground">Log your protocol (serums, supplements, devices) and see the objective correlation to your scalp data.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Abstract Visual Break */}
        <section className="h-[60vh] min-h-[400px] relative flex items-center justify-center border-y border-white/5">
          <div className="absolute inset-0">
            <img src={`${import.meta.env.BASE_URL}images/macro-follicle.png`} alt="Abstract macro follicle" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/60" />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
          </div>
          <div className="relative z-10 text-center max-w-2xl px-4">
            <Microscope className="w-12 h-12 text-white/50 mx-auto mb-6" />
            <p className="text-2xl md:text-3xl font-medium text-white leading-snug">
              "Finally, a way to know if what I'm doing is actually working, rather than just hoping."
            </p>
          </div>
        </section>

        {/* 7. Features Grid */}
        <section id="software" className="py-32 bg-background">
          <div className="container mx-auto px-4">
            <div className="mb-16">
              <div className="inline-flex items-center rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-white border border-white/10 mb-6">
                Software
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Intelligence over intuition.</h2>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-neutral-950 rounded-2xl p-6 border border-white/5 flex flex-col">
                <LineChart className="text-emerald-500 mb-4 h-8 w-8" />
                <h3 className="text-lg font-bold mb-2">Trend Analysis</h3>
                <p className="text-sm text-muted-foreground flex-1">Graph your hair caliber and density over months. See the slope of your progress.</p>
              </div>
              <div className="bg-neutral-950 rounded-2xl p-6 border border-white/5 flex flex-col">
                <Zap className="text-emerald-500 mb-4 h-8 w-8" />
                <h3 className="text-lg font-bold mb-2">Routine Efficacy</h3>
                <p className="text-sm text-muted-foreground flex-1">Isolate variables. Find out exactly which intervention is driving your results.</p>
              </div>
              <div className="bg-neutral-950 rounded-2xl p-6 border border-white/5 flex flex-col">
                <Activity className="text-emerald-500 mb-4 h-8 w-8" />
                <h3 className="text-lg font-bold mb-2">Scalp Health</h3>
                <p className="text-sm text-muted-foreground flex-1">Monitor erythema, flaking, and sebum buildup before they disrupt growth.</p>
              </div>
              <div className="bg-neutral-950 rounded-2xl p-6 border border-white/5 flex flex-col">
                <Smartphone className="text-emerald-500 mb-4 h-8 w-8" />
                <h3 className="text-lg font-bold mb-2">Exportable Data</h3>
                <p className="text-sm text-muted-foreground flex-1">Generate clinical reports to share with your dermatologist or trichologist.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Pricing & Value Prop */}
        <section className="py-24 bg-neutral-950 border-y border-white/5">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto bg-background rounded-3xl p-8 md:p-12 border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
              
              <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4">The Starter Bundle</h2>
                  <p className="text-muted-foreground mb-8">Everything you need to map your baseline and start tracking objective progress.</p>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="text-emerald-500 h-5 w-5 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-white">Pilo Microscope</div>
                        <div className="text-sm text-muted-foreground">Clinical-grade 200x optics</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="text-emerald-500 h-5 w-5 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-white">3 Months Intelligence Access</div>
                        <div className="text-sm text-muted-foreground">Full data analytics suite</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-neutral-900 rounded-2xl p-8 border border-white/5 text-center">
                  <div className="text-5xl font-bold text-white mb-2">£59</div>
                  <div className="text-sm text-muted-foreground mb-8">Then just £7/month. Cancel anytime.</div>
                  
                  <Button size="lg" className="w-full h-14 text-base font-medium rounded-xl bg-white text-black hover:bg-neutral-200" onClick={() => setCheckoutOpen(true)}>
                    Secure your bundle
                  </Button>
                  <div className="mt-4 text-xs text-neutral-500 font-mono">Ships within 24 hours.</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. FAQ Section */}
        <section id="faq" className="py-32 bg-background">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
            
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1" className="border-white/10">
                <AccordionTrigger className="text-left font-medium text-lg hover:text-white">Does Pilo give medical advice?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                  No. Pilo is a tracking and analytics tool. We provide objective data about your scalp health, hair density, and shaft thickness. We do not diagnose conditions or prescribe treatments. You can easily export your Pilo data to share with a medical professional.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="border-white/10">
                <AccordionTrigger className="text-left font-medium text-lg hover:text-white">How does the £7/month subscription work?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                  The £59 starter bundle includes your device and your first 3 months of access to the Pilo Intelligence app. After 3 months, the subscription renews at £7/month. This covers the cloud storage of your high-res scans, the AI analysis models, and continuous app updates. You can cancel anytime.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border-white/10">
                <AccordionTrigger className="text-left font-medium text-lg hover:text-white">What phones are compatible?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                  The Pilo device connects via a direct, secure Wi-Fi network to your phone. It is compatible with iOS 15.0 or later, and Android 10.0 or later.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4" className="border-white/10">
                <AccordionTrigger className="text-left font-medium text-lg hover:text-white">Do I need to shave my head to use it?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                  No. The device is designed to part hair effectively to view the scalp directly, regardless of hair length.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>

        {/* 10. Final CTA */}
        <section className="py-32 relative overflow-hidden bg-neutral-950 border-t border-white/10 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[300px] bg-emerald-500/10 blur-[120px] pointer-events-none"></div>
          <div className="container mx-auto px-4 max-w-3xl relative z-10">
            <h2 className="text-4xl md:text-6xl font-bold mb-8">Take control of your data.</h2>
            <p className="text-xl text-muted-foreground mb-10">
              The earlier you start tracking, the sooner you find what works.
            </p>
            <Button size="lg" className="h-14 px-10 text-lg rounded-full bg-white text-black hover:bg-neutral-200" onClick={() => setCheckoutOpen(true)}>
              Order the Starter Bundle
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-background">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <div className="font-mono font-bold text-white mb-4 md:mb-0">PILO</div>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-white transition-colors">Member Login</Link>
            <span className="cursor-pointer hover:text-white transition-colors">Terms of Service</span>
            <span className="cursor-pointer hover:text-white transition-colors">Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
