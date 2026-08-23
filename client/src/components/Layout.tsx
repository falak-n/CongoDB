import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  dbConnected: boolean | null;
}

export function Layout({ children, dbConnected }: LayoutProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
              <svg
                className="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                SkillBridge
              </h1>
              <p className="text-xs text-slate-500">
                Career path explorer powered by CognoDB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {dbConnected === null ? (
              <span className="badge bg-slate-100 text-slate-500">
                Checking database...
              </span>
            ) : dbConnected ? (
              <span className="badge bg-emerald-100 text-emerald-700">
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            ) : (
              <span className="badge bg-red-100 text-red-700">
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                Database offline
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-slate-500 sm:px-6">
          Built with React + CognoDB graph database
        </div>
      </footer>
    </div>
  );
}
