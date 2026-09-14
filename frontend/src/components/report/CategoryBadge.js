export default function CategoryBadge({ category }) {
  return (
    <span className="inline-block rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
      {category}
    </span>
  );
}