"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Atom, Cpu, Bot, LayoutDashboard, Sparkles, BarChart3 } from "lucide-react";

const ACTIVE_USER_STORAGE_KEY = "physics-platform-active-user";
const AUTH_CHANGE_EVENT = "physics-platform-auth-changed";

interface AuthUser {
  id: string;
  name: string;
  username: string;
  password: string;
  fullNameArabic: string;
  email: string;
  role: "teacher" | "student";
  isOwner: boolean;
  status: "pending" | "approved" | "rejected";
}

const getStoredAuthUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;

  try {
    const savedUser = window.localStorage.getItem(ACTIVE_USER_STORAGE_KEY);
    if (!savedUser) return null;

    const parsedUser = JSON.parse(savedUser) as AuthUser;
    return parsedUser.status === "approved" ? parsedUser : null;
  } catch {
    return null;
  }
};

export function Navbar() {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const syncAuthState = () => {
      setIsAuthenticated(Boolean(getStoredAuthUser()));
    };

    syncAuthState();
    window.addEventListener("storage", syncAuthState);
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuthState);

    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuthState);
    };
  }, []);

  const navLinks = [
    { name: "الرئيسية", href: "/" },
    { name: "المختبر التفاعلي", href: "/simulation", icon: Cpu },
    { name: "الرسوم التفاعلية", href: "/graphs", icon: BarChart3 },
    { name: "المساعد الذكي", href: "/ai-assistant", icon: Bot },
    { name: "لوحة التحكم", href: "/dashboard", icon: LayoutDashboard },
  ];

  if (!isAuthenticated) {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4 backdrop-blur-md bg-slate-950/70 border-b border-slate-800/60">
      <div className="container mx-auto max-w-7xl flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-all shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Atom className="w-6 h-6 animate-spin-slow" />
          </div>
          <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-slate-100 via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
            PhysX
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* CTA Button */}
        <Link
          href="/simulation"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
        >
          <Sparkles className="w-3.5 h-3.5 fill-current" />
          <span>ابدأ التجربة</span>
        </Link>
      </div>
    </header>
  );
}