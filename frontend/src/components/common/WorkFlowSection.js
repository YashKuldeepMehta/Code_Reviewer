import {
  GitPullRequest,
  Brain,
  FileText,
  CheckCircle
} from "lucide-react";

import GitHubIcon from "../icons/Githubicon";

export default function WorkflowSection() {

  const steps = [
    [GitHubIcon, "Connect GitHub"],
    [GitPullRequest, "Create PR"],
    [Brain, "AI Analysis"],
    [FileText, "Generate Report"],
    [CheckCircle, "Post Feedback"]
  ];

  return (
    <section
      id="workflow"
      className="py-24 bg-slate-900"
    >
      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-5xl font-bold text-center mb-20">
          How It Works
        </h2>

        <div className="flex flex-wrap justify-center gap-8">

          {steps.map(([Icon, label]) => (
            <div
              key={label}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center">
                <Icon />
              </div>

              <p className="mt-4">{label}</p>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}