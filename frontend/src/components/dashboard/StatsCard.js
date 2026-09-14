import { FolderGit2, FileText, TrendingUp, AlertTriangle } from "lucide-react";

export default function StatsCards({ stats }) {
  const cards = [
    { title: "Repositories", value: stats.repositories, icon: FolderGit2 },
    { title: "Reports Generated", value: stats.totalReports, icon: FileText },
    { title: "Average Score", value: stats.averageScore, icon: TrendingUp },
    { title: "Critical Issues", value: stats.criticalIssuesCount, icon: AlertTriangle },
  ];

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-slate-400 text-sm">{card.title}</p>
                <h2 className="text-3xl font-bold mt-2">{card.value}</h2>
              </div>
              <Icon size={30} className="text-indigo-400" />
            </div>
          </div>
        );
      })}
    </div>
  );
}