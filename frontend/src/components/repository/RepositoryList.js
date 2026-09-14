"use client";

import RepositoryCard from "./RepositoryCard";

export default function RepositoryList({
  title,
  repositories,
  connected,
  onConnect,
  onDisconnect,
}) {
  return (
    <div className="space-y-4">

      <h2 className="text-xl font-bold">
        {title}
      </h2>

      {repositories.map((repo) => (
        <RepositoryCard
          key={
            connected
              ? repo._id
              : repo.githubRepoId
          }
          repository={repo}
          connected={connected}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
        />
      ))}
    </div>
  );
}