"use client";

export default function RepositorySearch({
  value,
  onChange,
}) {
  return (
    <input
      type="text"
      placeholder="Search repositories..."
      value={value}
      onChange={(e) =>
        onChange(e.target.value)
      }
      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none"
    />
  );
}