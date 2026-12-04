import { Bot, Menu, UserPlus } from 'lucide-react';
import type { WorkspaceTab } from '../types/career';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onOpenMobileNav: () => void;
  onNewStudent: () => void;
  onAskAgent: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  overview: 'Dashboard',
  discover: 'Discover Careers',
  roadmap: 'My Roadmap & AI Coach',
  codeAudit: 'Code Proof Lab',
  resume: 'Skill & Resume Lab',
  projects: 'Project Studio',
  outreach: 'Outreach & Application Tracker',
  opportunities: 'Opportunities',
  jury: 'Hiring Jury',
  profile: 'My Profile',
};

export function TopBar({ activeTab, onOpenMobileNav, onNewStudent, onAskAgent }: TopBarProps) {
  return (
    <header role="banner" className="border-b border-slate-800/90 bg-[#090D16]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#111827] text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 whitespace-nowrap">HireReadyOS</span>
            <span className="text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-white truncate">{TAB_TITLES[activeTab]}</span>
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNewStudent}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700/80 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-violet-400/70 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <UserPlus className="h-3.5 w-3.5 text-violet-300 shrink-0" aria-hidden="true" />
            <span>New Student</span>
          </button>

          <button
            type="button"
            onClick={onAskAgent}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:from-cyan-300 hover:to-emerald-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Ask Career Agent</span>
          </button>
        </div>
      </div>
    </header>
  );
}
