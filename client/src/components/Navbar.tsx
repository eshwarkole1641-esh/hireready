import type { WorkspaceTab } from '../types/career';

interface NavbarProps {
  hasOnboarded: boolean;
  activeTab: WorkspaceTab;
  onNavigate: (tab: WorkspaceTab) => void;
  onResetPlan: () => void;
}

const HEADER_LINKS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'discover', label: 'Translator' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'projects', label: 'Projects' },
  { id: 'jury', label: 'Hiring Jury' },
];

export function Navbar({ hasOnboarded, activeTab, onNavigate, onResetPlan }: NavbarProps) {
  return (
    <header className="border-b border-slate-800/90 bg-[#0B0F17]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#main-content"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('overview');
          }}
          className="text-xl font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
        >
          HireReadyOS
        </a>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
          {HEADER_LINKS.map((link) => {
            const isActive = hasOnboarded && activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                disabled={!hasOnboarded}
                onClick={() => onNavigate(link.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm ${
                  !hasOnboarded
                    ? 'border-transparent text-slate-500 cursor-not-allowed'
                    : isActive
                      ? 'border-sky-400 text-slate-50'
                      : 'border-transparent text-slate-300 hover:text-slate-50 hover:border-slate-600'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          {hasOnboarded ? (
            <button
              type="button"
              onClick={onResetPlan}
              className="rounded-lg border border-slate-700 bg-[#121824] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-slate-500 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Reset Clarity Input
            </button>
          ) : (
            <a
              href="#confusion-intake"
              className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              Start Clarity Audit
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
