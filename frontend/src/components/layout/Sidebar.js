"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderGit2,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

export default function Sidebar() {
  const pathname = usePathname();

  const logout = useAuthStore(
    (state) => state.logout
  );

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  const items = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Repositories",
      href: "/repositories",
      icon: FolderGit2,
    },
    {
      name: "Reports",
      href: "/reports",
      icon: FileText,
    },
  ];

  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col">

      <div className="p-6 border-b border-slate-800">

        <h2 className="text-xl font-bold">
          AI Review Assistant
        </h2>

      </div>

      <nav className="flex-1 p-4 space-y-2">

        {items.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                pathname === item.href
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500 hover:text-white transition"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </aside>
  );
}