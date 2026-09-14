import {
  ShieldCheck,
  Zap,
  Code2,
  Sparkles
} from "lucide-react";

export default function FeaturesSection() {

  const features = [
    {
      icon: ShieldCheck,
      title: "Security Analysis",
      desc: "Detect vulnerabilities before deployment."
    },
    {
      icon: Zap,
      title: "Performance Review",
      desc: "Identify bottlenecks and inefficient code."
    },
    {
      icon: Code2,
      title: "Clean Code Checks",
      desc: "Improve readability and maintainability."
    },
    {
      icon: Sparkles,
      title: "AI Refactoring",
      desc: "Generate production-ready improvements."
    }
  ];

  return (
    <section
      id="features"
      className="py-24"
    >
      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-5xl font-bold text-center">
          Features
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">

          {features.map((feature) => (
            <div
              key={feature.title}
              className="p-8 rounded-2xl border border-slate-800 bg-slate-900 hover:border-indigo-500 transition"
            >
              <feature.icon
                size={40}
                className="text-indigo-400"
              />

              <h3 className="mt-5 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="text-slate-400 mt-3">
                {feature.desc}
              </p>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}