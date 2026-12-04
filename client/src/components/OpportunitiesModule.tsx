import { useMemo, useState } from 'react';
import { Lock, Search, Unlock } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import type {
  OpportunitiesData,
  OutreachData,
  ReadinessSnapshot,
  StudentProfile,
} from '../types/career';
import { OffCampusBypassCard } from './OffCampusBypassCard';
import { SkeletonLoader } from './SkeletonLoader';

interface OpportunitiesModuleProps {
  profile: StudentProfile;
  readiness: ReadinessSnapshot;
  completedModulesCount: number;
  data: OpportunitiesData | null;
  bypassData: OutreachData | null;
  isLoading: boolean;
  isBypassLoading: boolean;
  onRefresh: () => Promise<void>;
  onPersonalizeBypass: (input: {
    targetStartup: string;
    targetRole: string;
    proofHighlight: string;
    cgpaConstraint: string;
  }) => Promise<void>;
  onOpenOutreach: () => void;
}

export function OpportunitiesModule({
  profile,
  readiness,
  completedModulesCount,
  data,
  bypassData,
  isLoading,
  isBypassLoading,
  onRefresh,
  onPersonalizeBypass,
  onOpenOutreach,
}: OpportunitiesModuleProps) {
  const [filterQuery, setFilterQuery] = useState('');
  const debouncedQuery = useDebounce(filterQuery, 200).trim().toLowerCase();

  const filteredHackathons = useMemo(() => {
    if (!data) return [];
    if (!debouncedQuery) return data.hackathonTracks;
    return data.hackathonTracks.filter(
      (t) =>
        t.name.toLowerCase().includes(debouncedQuery) ||
        t.theme.toLowerCase().includes(debouncedQuery) ||
        t.winningAngle.toLowerCase().includes(debouncedQuery),
    );
  }, [data, debouncedQuery]);

  const filteredOss = useMemo(() => {
    if (!data) return [];
    if (!debouncedQuery) return data.openSourceTargets;
    return data.openSourceTargets.filter(
      (o) =>
        o.repoCategory.toLowerCase().includes(debouncedQuery) ||
        o.contributionType.toLowerCase().includes(debouncedQuery) ||
        o.whyHiringManagersCare.toLowerCase().includes(debouncedQuery),
    );
  }, [data, debouncedQuery]);

  const filteredRoles = useMemo(() => {
    if (!data) return [];
    if (!debouncedQuery) return data.targetRoles;
    return data.targetRoles.filter(
      (r) =>
        r.roleTitle.toLowerCase().includes(debouncedQuery) ||
        r.companyTier.toLowerCase().includes(debouncedQuery) ||
        r.keyProofRequired.toLowerCase().includes(debouncedQuery),
    );
  }, [data, debouncedQuery]);

  return (
    <section aria-labelledby="opportunities-heading" className="space-y-6">
      <div className="rounded-2xl border border-emerald-500/35 bg-[#111827] p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-300">
            Modules 07 &amp; 08 · Opportunities &amp; Internships/Jobs
          </p>
          <h2 id="opportunities-heading" className="mt-1 text-2xl font-bold text-white">
            Readiness-Gated Action Hub
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Your live Industry Readiness (
            <span className="font-mono tabular-nums font-semibold text-emerald-300">
              {readiness.score}%
            </span>{' '}
            · {readiness.tier} · {completedModulesCount}/8 modules) gates hackathons, open-source
            targets, and real job roles.
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={onRefresh}
          className="min-h-[42px] rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:from-emerald-300 hover:to-cyan-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          {isLoading ? 'Syncing Gates...' : 'Sync Tailored Opportunities'}
        </button>
      </div>

      <OffCampusBypassCard
        profile={profile}
        bypassData={bypassData}
        isLoading={isBypassLoading}
        onPersonalize={onPersonalizeBypass}
        onOpenOutreach={onOpenOutreach}
      />

      {isLoading && (
        <SkeletonLoader
          label="Matching verified readiness score to hackathons, OSS targets, and hiring tiers..."
          rows={4}
        />
      )}

      {!isLoading && !data && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">
            Sync the Action Hub to generate personalized opportunities for{' '}
            <span className="font-semibold text-white">{profile.targetRole}</span> gated by your{' '}
            <span className="font-mono text-emerald-300">{readiness.score}%</span> readiness score.
          </p>
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[40px] rounded-lg border border-cyan-400/45 bg-[#090D16] px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Generate Action Hub Now
          </button>
        </div>
      )}

      {!isLoading && data && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-slate-200">{data.readinessInterpretation}</p>
            <div className="w-full md:w-72 shrink-0">
              <label htmlFor="opportunities-filter" className="sr-only">
                Filter opportunities by keyword
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="opportunities-filter"
                  type="search"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter tracks, OSS, or roles..."
                  className="w-full rounded-lg border border-slate-700/90 bg-[#090D16] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-base font-semibold text-white">
              Module 07 · Tailored Hackathon Tracks
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {filteredHackathons.map((track, idx) => {
                const unlocked = readiness.score >= track.requiredReadiness;
                return (
                  <article
                    key={idx}
                    className={`rounded-xl border p-5 space-y-3 ${
                      unlocked
                        ? 'border-emerald-400/45 bg-[#111827]'
                        : 'border-slate-800/90 bg-[#111827]/80 opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-slate-400">
                        Gate: {track.requiredReadiness}%
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          unlocked ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Unlocked</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Needs +{track.requiredReadiness - readiness.score}%</span>
                          </>
                        )}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{track.name}</h4>
                    <p className="text-xs text-cyan-300">{track.theme}</p>
                    <p className="text-xs leading-relaxed text-slate-300">{track.winningAngle}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-base font-semibold text-white">
              Module 07 · High-Signal Open-Source Targets
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {filteredOss.map((oss, idx) => {
                const unlocked = readiness.score >= oss.requiredReadiness;
                return (
                  <article
                    key={idx}
                    className={`rounded-xl border p-5 space-y-3 ${
                      unlocked
                        ? 'border-emerald-400/45 bg-[#111827]'
                        : 'border-slate-800/90 bg-[#111827]/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-slate-400">
                        Gate: {oss.requiredReadiness}%
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          unlocked ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Unlocked</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Needs +{oss.requiredReadiness - readiness.score}%</span>
                          </>
                        )}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{oss.repoCategory}</h4>
                    <p className="text-xs text-violet-300">{oss.contributionType}</p>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {oss.whyHiringManagersCare}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-base font-semibold text-white">
              Module 08 · Readiness-Gated Internships &amp; Full-Time Roles
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {filteredRoles.map((role, idx) => {
                const unlocked = readiness.score >= role.requiredReadiness;
                return (
                  <article
                    key={idx}
                    className={`rounded-xl border p-5 space-y-3 ${
                      unlocked
                        ? 'border-emerald-400/45 bg-[#111827]'
                        : 'border-slate-800/90 bg-[#111827]/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-slate-400">
                        Gate: {role.requiredReadiness}%
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          unlocked ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Ready to Apply</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Locked ({role.requiredReadiness - readiness.score}% gap)</span>
                          </>
                        )}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{role.roleTitle}</h4>
                    <p className="text-xs text-cyan-300">{role.companyTier}</p>
                    <p className="text-xs leading-relaxed text-slate-300">
                      Required Proof: {role.keyProofRequired}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
