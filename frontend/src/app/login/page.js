"use client";

export default function LoginPage() {

  const handleLogin = () => {
    window.location.href =
      "http://localhost:5000/api/auth/github";
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <h1 className="text-3xl font-bold text-center text-white">
          Welcome Back
        </h1>

        <p className="text-center text-slate-400 mt-3">
          Sign in using GitHub to continue
        </p>

        <button
          onClick={handleLogin}
          className="w-full mt-8 bg-white text-black py-3 rounded-xl font-semibold hover:bg-slate-200 transition"
        >
          Continue with GitHub
        </button>

      </div>

    </div>
  );
}