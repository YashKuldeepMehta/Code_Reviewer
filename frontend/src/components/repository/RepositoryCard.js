"use client";

export default function RepositoryCard({
  repository,
  connected,
  onConnect,
  onDisconnect,
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">

      <div className="flex justify-between items-start">

        <div>
          <h3 className="font-semibold text-lg">
            {repository.name}
          </h3>

          <p className="text-sm text-slate-400">
            {repository.private
              ? "Private"
              : "Public"}
          </p>
    </div>

        {connected ? (
          <button
            onClick={() =>
              onDisconnect(
                repository._id
              )
            }
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700"
          >
            Disconnect
          </button>
        ) : (
          <button
            onClick={() =>
              onConnect(repository)
            }
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700"
          >
            Connect
          </button>
        )}
      </div>

    </div>
  );
}