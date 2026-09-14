"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import ProtectedRoute from "@/components/common/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";

import RepositoryList from "@/components/repository/RepositoryList";
import RepositorySearch from "@/components/repository/RepositorySearch";

import {
  useRepositories,
} from "@/hooks/useRepositories";

export default function RepositoriesPage() {
  const {
    githubRepositories,
    connectedRepositories,
    fetchRepositories,
    connectRepository,
    disconnectRepository,
  } = useRepositories();

  const [search, setSearch] =
    useState("");

  useEffect(() => {
    fetchRepositories();
  }, []);

  const connectedIds =
    useMemo(
      () =>
        new Set(
          connectedRepositories.map(
            (repo) =>
              repo.githubRepoId
          )
        ),
      [connectedRepositories]
    );

  const filteredGithubRepos =
    githubRepositories.filter(
      (repo) =>
        repo.name
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  const availableRepositories =
    filteredGithubRepos.filter(
      (repo) =>
        !connectedIds.has(
          repo.githubRepoId
        )
    );

  const connectedReposFiltered =
    connectedRepositories.filter(
      (repo) =>
        repo.name
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  return (
    <ProtectedRoute>

      <div className="min-h-screen flex bg-slate-950 text-white">

        <Sidebar />

        <main className="flex-1 p-8 space-y-8">

          <div>

            <h1 className="text-3xl font-bold">
              Repositories
            </h1>

            <p className="text-slate-400 mt-2">
              Manage repositories monitored by AI
            </p>

          </div>

          <RepositorySearch
            value={search}
            onChange={setSearch}
          />

          <RepositoryList
            title={`Connected Repositories (${connectedReposFiltered.length})`}
            repositories={
              connectedReposFiltered
            }
            connected={true}
            onDisconnect={
              disconnectRepository
            }
          />

          <RepositoryList
            title={`Available Repositories (${availableRepositories.length})`}
            repositories={
              availableRepositories
            }
            connected={false}
            onConnect={
              connectRepository
            }
          />

        </main>

      </div>

    </ProtectedRoute>
  );
}