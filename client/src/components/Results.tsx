import type { Skill, SkillPathStep, Course, SimilarRole } from "../api/client";

const categoryColors: Record<string, string> = {
  Programming: "bg-blue-100 text-blue-700",
  Frontend: "bg-violet-100 text-violet-700",
  Backend: "bg-indigo-100 text-indigo-700",
  Data: "bg-cyan-100 text-cyan-700",
  "AI/ML": "bg-purple-100 text-purple-700",
  DevOps: "bg-orange-100 text-orange-700",
  Cloud: "bg-sky-100 text-sky-700",
  Security: "bg-red-100 text-red-700",
  Design: "bg-pink-100 text-pink-700",
  Management: "bg-amber-100 text-amber-700",
  Mobile: "bg-teal-100 text-teal-700",
  Infrastructure: "bg-slate-200 text-slate-700",
};

function SkillBadge({ skill, highlight }: { skill: Skill; highlight?: boolean }) {
  const color = categoryColors[skill.category] || "bg-slate-100 text-slate-700";
  return (
    <span
      className={`badge ${highlight ? "ring-2 ring-brand-400 ring-offset-1 " : ""}${color}`}
    >
      {skill.name}
    </span>
  );
}

interface SkillGapPanelProps {
  missingSkills: Skill[];
  prerequisiteChain: Skill[];
}

export function SkillGapPanel({
  missingSkills,
  prerequisiteChain,
}: SkillGapPanelProps) {
  if (missingSkills.length === 0) {
    return (
      <div className="card border-emerald-200 bg-emerald-50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
            <svg
              className="h-5 w-5 text-emerald-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-emerald-900">
              You're ready for this role!
            </h3>
            <p className="text-sm text-emerald-700">
              You already have all the required skills for this transition.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="mb-1 text-base font-semibold text-slate-900">
        Skills to Learn
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        {missingSkills.length} skill{missingSkills.length !== 1 ? "s" : ""} needed
        for this transition
      </p>
      <div className="flex flex-wrap gap-2">
        {missingSkills.map((skill) => (
          <SkillBadge key={skill.id} skill={skill} highlight />
        ))}
      </div>

      {prerequisiteChain.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-4">
          <h4 className="mb-2 text-sm font-medium text-slate-700">
            Prerequisites (via BUILDS_ON, up to 3 hops)
          </h4>
          <div className="flex flex-wrap gap-2">
            {prerequisiteChain.map((skill) => (
              <SkillBadge key={skill.id} skill={skill} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PathVisualizationProps {
  pathSteps: SkillPathStep[];
  fromRoleName: string;
  toRoleName: string;
}

export function PathVisualization({
  pathSteps,
  fromRoleName,
  toRoleName,
}: PathVisualizationProps) {
  if (pathSteps.length === 0) {
    return null;
  }

  return (
    <div className="card">
      <h3 className="mb-1 text-base font-semibold text-slate-900">
        Skill Bridge Path
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        Multi-hop traversal from {fromRoleName} to {toRoleName} via RELATED_TO
        relationships
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {pathSteps.map((step, index) => (
          <div key={`${step.skill.id}-${index}`} className="flex items-center gap-2">
            <SkillBadge skill={step.skill} highlight={step.isGap} />
            {index < pathSteps.length - 1 && (
              <svg
                className="h-4 w-4 shrink-0 text-slate-300"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

interface CourseListProps {
  courses: Course[];
}

export function CourseList({ courses }: CourseListProps) {
  if (courses.length === 0) return null;

  return (
    <div className="card">
      <h3 className="mb-1 text-base font-semibold text-slate-900">
        Recommended Courses
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        Courses ranked by how many gap skills they cover
      </p>
      <div className="space-y-3">
        {courses.map((course) => (
          <a
            key={course.id}
            href={course.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start justify-between rounded-lg border border-slate-100 p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/50"
          >
            <div>
              <h4 className="font-medium text-slate-900">{course.title}</h4>
              <p className="mt-0.5 text-sm text-slate-500">{course.provider}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.skillsCovered.map((skill) => (
                  <span
                    key={skill}
                    className="badge bg-brand-50 text-brand-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <span className="shrink-0 text-sm text-slate-400">
              {course.durationHours}h
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

interface SimilarRolesPanelProps {
  similarRoles: SimilarRole[];
}

export function SimilarRolesPanel({ similarRoles }: SimilarRolesPanelProps) {
  if (similarRoles.length === 0) return null;

  return (
    <div className="card">
      <h3 className="mb-1 text-base font-semibold text-slate-900">
        Similar Roles
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        Roles sharing 50%+ of your current skills (graph pattern match)
      </p>
      <div className="space-y-2">
        {similarRoles.map(({ role, sharedSkills, totalRequired, overlapPercent }) => (
          <div
            key={role.id}
            className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3"
          >
            <div>
              <p className="font-medium text-slate-900">{role.name}</p>
              <p className="text-xs text-slate-500">{role.category}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-brand-600">
                {overlapPercent}%
              </p>
              <p className="text-xs text-slate-400">
                {sharedSkills}/{totalRequired} skills
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
