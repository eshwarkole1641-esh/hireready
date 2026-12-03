import { Suspense, lazy, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { BentoOverview } from './components/BentoOverview';
import { BuildShowcaseModule } from './components/BuildShowcaseModule';
import { DiscoverModule } from './components/DiscoverModule';
import { Navbar } from './components/Navbar';
import { OnboardingConfusion } from './components/OnboardingConfusion';
import { OpportunitiesModule } from './components/OpportunitiesModule';
import { RoadmapCoachModule } from './components/RoadmapCoachModule';
import { SkeletonLoader } from './components/SkeletonLoader';
import { useCareerOS } from './hooks/useCareerOS';
import type { WorkspaceTab } from './types/career';

const ResumeSurgeryModule = lazy(() => import('./components/ResumeSurgeryModule'));
const HiringJuryModule = lazy(() => import('./components/HiringJuryModule'));

const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Bento Hub' },
  { id: 'discover', label: '1. Discover' },
  { id: 'roadmap', label: '2–3. Roadmap & Coach' },
  { id: 'projects', label: '4. Anti-Tutorial Projects' },
  { id: 'resume', label: '5. Resume Surgery' },
  { id: 'jury', label: '6. Hiring Jury' },
  { id: 'opportunities', label: '7–8. Opportunities' },
];

export default function App() {
  const {
    hasOnboarded,
    activeTab,
    setActiveTab,
    profile,
    loadingModules,
    errorMessage,
    clearError,
    liveAnnouncement,
    lastCacheHit,
    discoverData,
    roadmapData,
    completedMilestoneIds,
    agentCoachData,
    projectsData,
    resumeData,
    juryStartData,
    juryEvaluationData,
    opportunitiesData,
    ecosystemBlocks,
    completedModulesCount,
    readiness,
    launchCareerClarity,
    resetToConfusion,
    runDiscover,
    runRoadmap,
    runAgentCoach,
    toggleMilestone,
    runProjects,
    runResumeSurgery,
    runJuryStart,
    runJuryEvaluate,
    runOpportunities,
  } = useCareerOS();

  const [prefilledJuryProject, setPrefilledJuryProject] = useState<{
    title: string;
    description: string;
    stack: string;
  } | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <Navbar
        hasOnboarded={hasOnboarded}
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onResetPlan={resetToConfusion}
      />

      <div className="sr-only" aria-live="polite" role="status">
        {liveAnnouncement}
      </div>

      <main id="main-content" className="flex-1">
        {!hasOnboarded ? (
          <OnboardingConfusion
            initialProfile={profile}
            onLaunch={launchCareerClarity}
            isLaunching={Boolean(loadingModules.discover || loadingModules.roadmap)}
          />
        ) : (
          <div className="mx-auto max-w-[1400px] px-6 py-6 space-y-6">
            <div className="flex flex-col gap-4 border-b border-slate-800 pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="HireReadyOS Modules"
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
              >
                {WORKSPACE_TABS.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        selected
                          ? 'bg-sky-500 text-slate-950 font-semibold'
                          : 'bg-[#121824] text-slate-300 hover:text-slate-50 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
                <span>
                  Progress:{' '}
                  <strong className="font-mono tabular-nums text-slate-100">
                    {completedModulesCount}/8
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Readiness:{' '}
                  <strong className="font-mono tabular-nums text-emerald-300">
                    {readiness.score}%
                  </strong>
                </span>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200"
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  aria-label="Dismiss error"
                  className="rounded p-1 text-rose-300 hover:bg-rose-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {activeTab === 'overview' && (
              <BentoOverview
                profile={profile}
                readiness={readiness}
                ecosystemBlocks={ecosystemBlocks}
                completedModulesCount={completedModulesCount}
                lastCacheHit={lastCacheHit}
                onSelectTab={setActiveTab}
              />
            )}

            {activeTab === 'discover' && (
              <DiscoverModule
                profile={profile}
                data={discoverData}
                isLoading={Boolean(loadingModules.discover)}
                onTranslate={runDiscover}
              />
            )}

            {activeTab === 'roadmap' && (
              <RoadmapCoachModule
                profile={profile}
                roadmapData={roadmapData}
                completedMilestoneIds={completedMilestoneIds}
                coachData={agentCoachData}
                isLoadingRoadmap={Boolean(loadingModules.roadmap)}
                isLoadingCoach={Boolean(loadingModules.coach)}
                onGenerateRoadmap={runRoadmap}
                onToggleMilestone={toggleMilestone}
                onAskCoach={runAgentCoach}
              />
            )}

            {activeTab === 'projects' && (
              <BuildShowcaseModule
                profile={profile}
                data={projectsData}
                isLoading={Boolean(loadingModules.projects)}
                onGenerate={runProjects}
                onSendToJury={(project) => {
                  setPrefilledJuryProject(project);
                  setActiveTab('jury');
                }}
              />
            )}

            {activeTab === 'resume' && (
              <Suspense
                fallback={<SkeletonLoader label="Loading Resume Surgery workspace..." rows={3} />}
              >
                <ResumeSurgeryModule
                  profile={profile}
                  data={resumeData}
                  isLoading={Boolean(loadingModules.resume)}
                  onAnalyze={runResumeSurgery}
                />
              </Suspense>
            )}

            {activeTab === 'jury' && (
              <Suspense
                fallback={<SkeletonLoader label="Convening Hiring Jury panel..." rows={4} />}
              >
                <HiringJuryModule
                  key={prefilledJuryProject?.title ?? 'default-jury'}
                  profile={profile}
                  prefilledProject={prefilledJuryProject}
                  startData={juryStartData}
                  evaluationData={juryEvaluationData}
                  isStarting={Boolean(loadingModules['jury-start'])}
                  isEvaluating={Boolean(loadingModules['jury-evaluate'])}
                  onStartJury={runJuryStart}
                  onEvaluateJury={runJuryEvaluate}
                />
              </Suspense>
            )}

            {activeTab === 'opportunities' && (
              <OpportunitiesModule
                profile={profile}
                readiness={readiness}
                completedModulesCount={completedModulesCount}
                data={opportunitiesData}
                isLoading={Boolean(loadingModules.opportunities)}
                onRefresh={() =>
                  runOpportunities({
                    readinessScore: readiness.score,
                    targetRole: profile.targetRole,
                    primaryStack: profile.coreStack,
                    completedModulesCount,
                  })
                }
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0B0F17] py-6">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>HireReadyOS — Proof-of-Work &amp; Industry Alignment Engine</p>
          <p>Built for Indian engineering students escaping blind DSA &amp; tutorial clones.</p>
        </div>
      </footer>
    </div>
  );
}
