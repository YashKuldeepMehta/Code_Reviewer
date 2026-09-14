"use client";

import GitHubIcon from "../icons/Githubicon";

export default function HeroSection() {

  const handleLogin = () => {
    window.location.href =
      "http://localhost:5000/api/auth/github";
  };

  return (
    <section className="relative py-32">

      <div className="absolute top-20 left-20 w-96 h-96 bg-indigo-600/20 blur-[150px] rounded-full" />
      <div className="absolute right-20 bottom-10 w-96 h-96 bg-purple-600/20 blur-[150px] rounded-full" />

      <div className="relative max-w-7xl mx-auto px-6 text-center">

        <span className="px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-sm">
          AI-Powered Pull Request Reviews
        </span>

        <h1 className="mt-8 text-6xl md:text-7xl font-extrabold leading-tight">
          Review Code
          <span className="block bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Before Bugs Reach Production
          </span>
        </h1>

        <p className="mt-8 text-xl text-slate-400 max-w-3xl mx-auto">
          Analyze pull requests automatically, detect
          vulnerabilities, improve performance and receive
          AI-generated refactoring suggestions directly
          inside GitHub.
        </p>

        <div className="mt-12 flex justify-center">
          <button
            onClick={handleLogin}
            className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-xl font-semibold hover:bg-slate-200"
          >
            <GitHubIcon />
            Continue with GitHub
          </button>
        </div>

      </div>
    </section>
  );
}