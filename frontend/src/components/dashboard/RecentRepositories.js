"use client";

import Link from "next/link";
import { FolderGit2 } from "lucide-react";

export default function RecentRepositories({
  repositories = [],
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

      <div className="flex justify-between items-center mb-6">

        <div className="flex items-center gap-3">

          <FolderGit2 className="text-indigo-400" />

          <h2 className="text-xl font-semibold">
            Connected Repositories
          </h2>

        </div>

        <Link
          href="/repositories"
          className="px-4 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
        >
          Manage
        </Link>

      </div>

      {repositories.length === 0 ? (
        <div className="text-slate-400">
          No repositories connected yet.
        </div>
      ) : (
        <div className="space-y-3">

          {repositories
            .slice(0, 5)
            .map((repo) => (
              <div
                key={repo._id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-800"
              >
                <div>

                  <h3 className="font-medium">
                    {repo.name}
                  </h3>

                  <p className="text-sm text-slate-400">
                    {repo.fullName}
                  </p>

                </div>

                <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full">
                  Connected
                </span>

              </div>
            ))}

        </div>
      )}

    </div>
  );
}