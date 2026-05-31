"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { LogOut, CloudSun, User } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (!session && !isLoginPage) {
        router.push("/admin/login");
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (!session && !isLoginPage) {
        router.push("/admin/login");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router, isLoginPage]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  // If loading and we are NOT on the login page, show loading state
  if (loading && !isLoginPage) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-white/50 uppercase tracking-widest font-semibold">
            Authenticating Admin...
          </span>
        </div>
      </div>
    );
  }

  // If on login page, render children directly without dashboard header
  if (isLoginPage) {
    return <>{children}</>;
  }

  // If unauthorized and loading finished, block page rendering while redirecting
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100 flex flex-col font-sans">
      {/* Admin Dashboard Header */}
      <header className="sticky top-0 bg-[#0a0a0f]/90 border-b border-slate-900 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2 text-cyan-400 font-bold group">
              <CloudSun className="w-6 h-6 animate-pulse" />
              <span className="text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                Telangana Weatherman
              </span>
              <span className="text-[9px] font-bold tracking-widest px-1.5 py-0.5 rounded bg-cyan-950/40 text-cyan-400 border border-cyan-500/20 uppercase">
                Admin
              </span>
            </Link>
            
            <nav className="hidden md:flex space-x-6 text-xs uppercase tracking-wider font-semibold">
              <Link
                href="/admin"
                className={`transition-colors cursor-pointer ${
                  pathname === "/admin" ? "text-cyan-400" : "text-white/60 hover:text-white"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/admin/new"
                className={`transition-colors cursor-pointer ${
                  pathname === "/admin/new" ? "text-cyan-400" : "text-white/60 hover:text-white"
                }`}
              >
                New Forecast
              </Link>
              <Link
                href="/"
                className="text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                View Live Site
              </Link>
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 text-xs text-white/60">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold truncate max-w-[120px]">{user.email}</span>
            </div>
            
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 text-xs font-semibold text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-white/30 font-light">
        Telangana Weatherman Admin Console | Secure Database Access Protected by RLS
      </footer>
    </div>
  );
}
