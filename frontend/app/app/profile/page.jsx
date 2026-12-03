"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserCircle, Mail, Calendar, LogOut, Settings, Sun, Moon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { formatDate } from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Account Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account identity, appearance preference, and session.
        </p>
      </div>

      <div className="pti-card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
            {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {user?.name || "Account User"}
            </h2>
            <p className="text-sm text-slate-500">{user?.email || ""}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 sm:grid-cols-2">
          <div className="flex items-center gap-3 text-sm">
            <UserCircle className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-xs text-slate-500">Full Name</div>
              <div className="font-medium text-slate-900 dark:text-white">
                {user?.name || "—"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Mail className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-xs text-slate-500">Email Address</div>
              <div className="font-medium text-slate-900 dark:text-white">
                {user?.email || "—"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Calendar className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-xs text-slate-500">Member Since</div>
              <div className="font-medium text-slate-900 dark:text-white">
                {user?.createdAt ? formatDate(user.createdAt) : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pti-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Appearance & Business Settings
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Switch between light and dark theme or update your company branding defaults.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={toggleTheme} className="pti-btn-secondary">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <Link href="/app/business" className="pti-btn-secondary">
            <Settings className="h-4 w-4" /> Business Settings
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}
