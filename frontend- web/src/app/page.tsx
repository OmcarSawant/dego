"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { ArrowRight, Star, Shield, Zap, TrendingUp, Users, CheckCircle2, Menu, X } from 'lucide-react';

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(212,255,0,0.2)]">
              <span className="text-primary-foreground font-black italic text-xl">D</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">DEGO</span>
          </div>

          <div className="hidden md:flex flex-1 items-center justify-end gap-8 text-sm font-medium text-muted-foreground mr-8">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primary transition-colors">How it works</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="hidden sm:flex">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-foreground p-2 focus:outline-none">
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-20 flex flex-col items-center gap-4 w-full bg-background/95 backdrop-blur-xl border-b border-white/5 py-8 transition-all px-6">
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">How it works</a>
            <div className="flex flex-col gap-4 w-full mt-4">
              <Link href="/auth/login" className="w-full">
                <Button variant="outline" className="w-full" onClick={() => setIsMobileMenuOpen(false)}>Login</Button>
              </Link>
              <Link href="/auth/register" className="w-full">
                <Button className="w-full" onClick={() => setIsMobileMenuOpen(false)}>Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative py-24 md:py-40 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full">
            <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-forest/20 rounded-full blur-[120px] animate-pulse" />
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest/20 border border-primary/20 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Zap size={16} className="text-primary" />
              <span className="text-xs font-bold uppercase tracking-widest text-primary-foreground">The Future of Influence</span>
            </div>

            <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              CONNECT. SCALE. <br />
              <span className="text-primary italic">DOMINATE.</span>
            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              DEGO is the premium bridge between elite Creators and global Brands.
              Negotiate, track, and secure payments in one seamless ecosystem.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-12 duration-1000">
              <Link href="/auth/register?role=creator" className="w-full sm:w-auto">
                <Button size="lg" className="h-16 px-10 text-lg w-full"> I&apos;m a Creator <ArrowRight size={20} /></Button>
              </Link>
              <Link href="/auth/register?role=business" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="h-16 px-10 text-lg w-full">I&apos;m a Brand</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-24 bg-charcoal/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-forest/20 rounded-lg flex items-center justify-center text-primary">
                  <Shield size={24} />
                </div>
                <h3 className="text-xl font-bold">Secure Escrow</h3>
                <p className="text-muted-foreground">Payments are locked safely until deliverables are approved. Total peace of mind for both sides.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-forest/20 rounded-lg flex items-center justify-center text-primary">
                  <TrendingUp size={24} />
                </div>
                <h3 className="text-xl font-bold">Real-time Analytics</h3>
                <p className="text-muted-foreground">Track engagement, ROI, and performance metrics with our high-end analytics engine.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-forest/20 rounded-lg flex items-center justify-center text-primary">
                  <Zap size={24} />
                </div>
                <h3 className="text-xl font-bold">Smart Contracts</h3>
                <p className="text-muted-foreground">Auto-generated sponsorship agreements based on your negotiation terms.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-24 border-y border-white/5">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-12 uppercase tracking-tighter italic">Trusted by the <span className="text-primary underline">Boldest</span></h2>
            <div className="flex flex-wrap justify-center gap-12 opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
              {/* Placeholders for brand logos */}
              <span className="text-2xl font-black italic tracking-tighter">NIKE</span>
              <span className="text-2xl font-black italic tracking-tighter">SONY</span>
              <span className="text-2xl font-black italic tracking-tighter">RED BULL</span>
              <span className="text-2xl font-black italic tracking-tighter">ADIDAS</span>
              <span className="text-2xl font-black italic tracking-tighter">APPLE</span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-black italic text-sm">D</span>
            </div>
            <span className="text-xl font-bold tracking-tight">DEGO</span>
          </div>
          <div className="flex gap-8 text-sm text-muted-foreground">
            <Link href="/auth/legal/terms" className="hover:text-primary">Terms</Link>
            <Link href="/auth/legal/privacy" className="hover:text-primary">Privacy</Link>
            <a href="mailto:support@dego.com" className="hover:text-primary">Support</a>
          </div>
          <p className="text-xs text-muted-foreground">© 2025 DEGO Systems. Built for the elite.</p>
        </div>
      </footer>
    </div>
  );
}
