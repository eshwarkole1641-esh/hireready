import {
  Code2,
  Compass,
  FolderGit2,
  Globe,
  LayoutGrid,
  Map,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import type { StudentProfile, WorkspaceTab } from '../types/career';
import { StudentAvatar } from './StudentAvatar';

interface SidebarNavProps {
  activeTab: WorkspaceTab;
  profile: StudentProfile;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof LayoutGrid;
  accentClass: string;
}> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutGrid, accentClass: 'text-cyan-300' },
  { id: 'discover', label: 'Discover Careers', icon: Compass, accentClass: 'text-cyan-400' },
  { id: 'roadmap', label: 'My Roadmap', icon: Map, accentClass: 'text-violet-400' },
  { id: 'codeAudit', label: 'Code Proof Lab', icon: Code2, accentClass: 'text-blue-400' },
  { id: 'projects', label: 'Project Studio', icon: FolderGit2, accentClass: 'text-amber-400' },
  {
    id: 'resume',
    label: 'Skill & Resume Lab',
    icon: SlidersHorizontal,
    accentClass: 'text-violet-300',
  },
  { id: 'outreach', label: 'Outreach & Tracker', icon: Send, accentClass: 'text-rose-400' },
  { id: 'jury', label: 'Hiring Jury', icon: ShieldCheck, accentClass: 'text-emerald-400' },
  { id: 'opportunities', label: 'Opportunities', icon: Globe, accentClass: 'text-emerald-300' },
  { id: 'profile', label: 'My Profile', icon: User, accentClass: 'text-cyan-300' },
];

export function SidebarNav({
  activeTab,
  profile,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}: SidebarNavProps) {
  const handleSelect = (tab: WorkspaceTab) => {
    onNavigate(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B1120] border-r border-slate-800/90 px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 px-2">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-sky-400 to-violet-500 text-sm font-bold text-slate-950">
              H
            </span>
            <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
              HireReadyOS
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="px-2 text-xs leading-relaxed text-slate-400">
          Proof · Quality · Outreach · Jury
        </p>

        <nav aria-label="Primary workspace navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full min-h-[38px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-500/20 via-indigo-500/15 to-cyan-500/15 text-white border border-violet-400/50'
                    : 'text-slate-300 hover:bg-[#111827] hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? item.accentClass : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-800/90">
        <button
          type="button"
          onClick={() => handleSelect('profile')}
          aria-label={`Open student profile for ${profile.fullName}`}
          className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            activeTab === 'profile'
              ? 'border-violet-400/55 bg-violet-500/15'
              : 'border-slate-800 bg-[#111827] hover:border-cyan-400/50'
          }`}
        >
          <StudentAvatar name={profile.fullName} style={profile.avatarStyle} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{profile.fullName}</p>
            <p className="text-xs text-cyan-300 truncate">{profile.targetRole}</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
