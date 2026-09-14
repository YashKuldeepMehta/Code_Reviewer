"use client";

import GitHubIcon from "../icons/Githubicon";

export default function CTASection() {

  const handleLogin = () => {
    window.location.href =
      "http://localhost:5000/api/auth/github";
  };

  return (
    <section className="py-28">
      <div className="max-w-4xl mx-auto text-center px-6">

        <h2 className="text-5xl font-bold">
          Start Reviewing Pull Requests with AI
        </h2>

        <p className="mt-6 text-slate-400 text-lg">
          Connect your GitHub repository and automate
          code reviews today.
        </p>

        <button
          onClick={handleLogin}
          className="mt-10 inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 rounded-xl hover:bg-indigo-700"
        >
          <GitHubIcon />
          Login with GitHub
        </button>

      </div>
    </section>
  );
}