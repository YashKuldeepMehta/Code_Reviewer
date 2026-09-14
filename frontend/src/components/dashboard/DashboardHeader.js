"use client";

import Image from "next/image";
import { useAuthStore } from "@/store/authStore";

export default function DashboardHeader() {
  const user = useAuthStore(
    (state) => state.user
  );

  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">

      <div>
        <h1 className="text-4xl font-bold">
          Welcome Back.
        </h1>

        <p className="text-slate-400 mt-2">
          Monitor repositories, pull requests and AI review reports.
        </p>
      </div>

      <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-3 rounded-xl">

        <Image
          src={user?.avatar || "/avatar.png"}
          alt={user?.username || "user"}
          width={42}
          height={42}
          className="rounded-full"
        />

        <div>
          <p className="font-medium">
            {user?.username}
          </p>

          <p className="text-xs text-slate-400">
            GitHub Connected
          </p>
        </div>

      </div>

    </div>
  );
}