"use client";

import Link from "next/link";
import Image from "next/image";
import { Sparkles, LayoutDashboard, LogOut } from "lucide-react";

import GitHubIcon from "../icons/Githubicon";
import { useAuthStore } from "@/store/authStore";

export default function Navbar() {
  const user = useAuthStore(
  (state) => state.user
);

const isAuthenticated = useAuthStore(
  (state) => state.isAuthenticated
);

const logout = useAuthStore(
  (state) => state.logout
);

  const handleLogin = () => {
    window.location.href =
      "http://localhost:5000/api/auth/github";
  };

  const handleLogout = async () => {
    await logout();

    window.location.href = "/";
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
            <Sparkles size={20} />
          </div>

          <div>
            <h1 className="font-bold text-lg text-white">
              AI Review Assistant
            </h1>

            <span className="text-xs text-indigo-400">
              GPT-4o Powered
            </span>
          </div>
        </Link>

        <div className="hidden md:flex gap-8 text-slate-300">
          <a
            href="#features"
            className="hover:text-white transition"
          >
            Features
          </a>

          <a
            href="#workflow"
            className="hover:text-white transition"
          >
            Workflow
          </a>
        </div>

        {!isAuthenticated ? (
          <button
            onClick={handleLogin}
            className="
              flex items-center gap-3
              px-5 py-2.5
              rounded-xl
              bg-white
              text-black
              font-medium
              hover:bg-slate-200
              transition
            "
          >
            <GitHubIcon className="w-5 h-5" />
            Login with GitHub
          </button>
        ) : (
          <div className="flex items-center gap-4">

            <div className="flex items-center gap-3 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">

              <Image
  src={user?.avatar}
  alt={user?.username}
  width={36}
  height={36}
  className="rounded-full"
/>

              <div className="hidden sm:block">
                <p className="text-sm font-medium text-white">
                  {user?.username}
                </p>

                <p className="text-xs text-slate-400">
                  Connected
                </p>
              </div>

            </div>

            <Link
              href="/dashboard"
              className="
                flex items-center gap-2
                px-4 py-2
                rounded-xl
                bg-indigo-600
                hover:bg-indigo-700
                transition
              "
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>

            <button
              onClick={handleLogout}
              className="
                flex items-center gap-2
                px-4 py-2
                rounded-xl
                border border-slate-700
                hover:bg-slate-900
                transition
              "
            >
              <LogOut size={16} />
              Logout
            </button>

          </div>
        )}

      </div>
    </nav>
  );
}