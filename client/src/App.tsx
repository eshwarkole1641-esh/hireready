import { Suspense, lazy, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { BuildShowcaseModule } from './components/BuildShowcaseModule';
import { CodeProofModule } from './components/CodeProofModule';
import { DashboardOverview } from './components/DashboardOverview';
import { DiscoverModule } from './components/DiscoverModule';
import { MyProfileModule } from './components/MyProfileModule';
import { OpportunitiesModule } from './components/OpportunitiesModule';
import { OutreachTrackerModule } from './components/OutreachTrackerModule';
import { RoadmapCoachModule } from './components/RoadmapCoachModule';
import { SidebarNav } from './components/SidebarNav';
import { SkeletonLoader } from './components/SkeletonLoader';
import { TopBar } from './components/TopBar';
import { useCareerOS } from './hooks/useCareerOS';

const ResumeSurgeryModule = lazy(() => import('./components/ResumeSurgeryModule'));
const HiringJuryModule = lazy(() => import('./components/HiringJuryModule'));

export default function App() {
  const {
    activeTab,
    setActiveTab,
    profile,
    updateProfile,
    skillStats,
    sprintMode,
    setSprintMode,
    dailySprints,
    toggleSprintTask,
    addSprintTask,
    removeSprintTask,
    applications,
    addApplication,
    updateApplicationStage,
    removeApplication,
    loadingModules,
    errorMessage,
    clearError,
    liveAnnouncement,
    discoverData,
    roadmapData,
    completedMilestoneIds,
    agentCoachData,
    projectsData,
    resumeData,
    codeAuditData,
    outreachData,
    bypassData,
    juryStartData,
    juryEvaluationData,
    opportunitiesData,
    ecosystemBlocks,
    readiness,
    launchCareerClarity,
    resetToConfusion,
    runDiscover,
    runRoadmap,
    runAgentCoach,
    toggleMilestone,
    runProjects,
    runCodeAudit,
    runOutreach,
    runBypassPlaybook,
    runResumeSurgery,
    runJuryStart,
    runJuryEvaluate,
    runOpportunities,
  } = useCareerOS();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [prefilledJuryProject, setPrefilledJuryProject] = useState<{
    title: string;
    description: string;
    stack: string;
  } | null>(null);

  const completedModulesCount = ecosystemBlocks.filter((b) => b.completed).length;

  return (
    <div className="min-h-screen flex bg-[#090D16] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-gradient-to-r focus:from-cyan-400 focus:to-emerald-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <SidebarNav
        activeTab={activeTab}
        profile={profile}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onNavigate={setActiveTab}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeTab={activeTab}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onNewStudent={resetToConfusion}
          onAskAgent={() => setActiveTab('roadmap')}
        />

        <div className="sr-only" aria-live="polite" role="status">
          {liveAnnouncement}
        </div>

        <main id="main-content" className="flex-1">
          <div className="mx-auto max-w-[1280px] px-6 py-6 space-y-6">
            {errorMessage && (
              <div
                role="alert"
                className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-sm text-rose-200"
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
              <DashboardOverview
                profile={profile}
                skillStats={skillStats}
                readiness={readiness}
                roadmapData={roadmapData}
                codeAuditData={codeAuditData}
                sprintMode={sprintMode}
                dailySprints={dailySprints}
                applications={applications}
                completedMilestoneIds={completedMilestoneIds}
                ecosystemBlocks={ecosystemBlocks}
                isLaunchingPlan={Boolean(loadingModules.discover || loadingModules.roadmap)}
                onSelectTab={setActiveTab}
                onLaunchPlan={launchCareerClarity}
                onChangeSprintMode={setSprintMode}
                onToggleSprint={toggleSprintTask}
                onAddSprint={addSprintTask}
                onRemoveSprint={removeSprintTask}
              />
            )}

            {activeTab === 'discover' && (
              <DiscoverModule
                key={`discover-${profile.targetRole}-${profile.collegeTopic}`}
                profile={profile}
                data={discoverData}
                isLoading={Boolean(loadingModules.discover)}
                onTranslate={runDiscover}
              />
            )}

            {activeTab === 'roadmap' && (
              <RoadmapCoachModule
                key={`roadmap-${profile.targetRole}-${profile.coreStack}-${profile.weeklyHours}`}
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

            {activeTab === 'codeAudit' && (
              <CodeProofModule
                key={`audit-${profile.targetRole}`}
                profile={profile}
                data={codeAuditData}
                isLoading={Boolean(loadingModules.codeAudit)}
                onAudit={runCodeAudit}
                onSendToJury={(project) => {
                  setPrefilledJuryProject(project);
                  setActiveTab('jury');
                }}
              />
            )}

            {activeTab === 'projects' && (
              <BuildShowcaseModule
                key={`projects-${profile.targetRole}-${profile.coreStack}`}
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
                fallback={<SkeletonLoader label="Loading Skill & Resume Lab..." rows={3} />}
              >
                <ResumeSurgeryModule
                  key={`resume-${profile.targetRole}`}
                  profile={profile}
                  data={resumeData}
                  isLoading={Boolean(loadingModules.resume)}
                  onAnalyze={runResumeSurgery}
                />
              </Suspense>
            )}

            {activeTab === 'outreach' && (
              <OutreachTrackerModule
                key={`outreach-${profile.targetRole}`}
                profile={profile}
                codeAuditData={codeAuditData}
                juryEvaluationData={juryEvaluationData}
                data={outreachData}
                bypassData={bypassData}
                isLoading={Boolean(loadingModules.outreach)}
                isBypassLoading={Boolean(loadingModules.bypass)}
                applications={applications}
                onGenerate={runOutreach}
                onPersonalizeBypass={runBypassPlaybook}
                onAddApplication={addApplication}
                onUpdateStage={updateApplicationStage}
                onRemoveApplication={removeApplication}
              />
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
                bypassData={bypassData}
                isLoading={Boolean(loadingModules.opportunities)}
                isBypassLoading={Boolean(loadingModules.bypass)}
                onRefresh={() =>
                  runOpportunities({
                    readinessScore: readiness.score,
                    targetRole: profile.targetRole,
                    primaryStack: profile.coreStack,
                    completedModulesCount,
                  })
                }
                onPersonalizeBypass={runBypassPlaybook}
                onOpenOutreach={() => setActiveTab('outreach')}
              />
            )}

            {activeTab === 'profile' && (
              <MyProfileModule
                profile={profile}
                skillStats={skillStats}
                readiness={readiness}
                isGeneratingPlan={Boolean(loadingModules.discover || loadingModules.roadmap)}
                onSaveProfile={updateProfile}
                onSaveAndGeneratePlan={launchCareerClarity}
              />
            )}
          </div>
        </main>

        <footer className="border-t border-slate-800/80 bg-[#090D16] py-5">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>HireReadyOS — Proof-of-Work &amp; Industry Alignment Engine</p>
            <p>Open &amp; free for engineering students building verifiable systems.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
