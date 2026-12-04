import { FormEvent, useState } from 'react';
import { Check, Copy, Plus, Send, Trash2 } from 'lucide-react';
import type {
  ApplicationEntry,
  ApplicationStage,
  CodeAuditData,
  JuryEvaluationData,
  OutreachData,
  StudentProfile,
} from '../types/career';
import { OffCampusBypassCard } from './OffCampusBypassCard';
import { SkeletonLoader } from './SkeletonLoader';

interface OutreachTrackerModuleProps {
  profile: StudentProfile;
  codeAuditData: CodeAuditData | null;
  juryEvaluationData: JuryEvaluationData | null;
  data: OutreachData | null;
  bypassData: OutreachData | null;
  isLoading: boolean;
  isBypassLoading: boolean;
  applications: ApplicationEntry[];
  onGenerate: (input: {
    mode: 'referralDm' | 'coldEmail' | 'rejectionRecovery';
    targetRole: string;
    targetCompany: string;
    companyTier: 'Startup' | 'Product MNC' | 'High-Growth Scaleup';
    proofHighlight: string;
    rejectionContext: string;
  }) => Promise<void>;
  onPersonalizeBypass: (input: {
    targetStartup: string;
    targetRole: string;
    proofHighlight: string;
    cgpaConstraint: string;
  }) => Promise<void>;
  onAddApplication: (entry: Omit<ApplicationEntry, 'id' | 'updatedAt'>) => void;
  onUpdateStage: (id: string, stage: ApplicationStage) => void;
  onRemoveApplication: (id: string) => void;
}

const STAGES: ApplicationStage[] = [
  'Saved',
  'Applied',
  'OA / Task',
  'Interviewing',
  'Rejected',
  'Offer',
];

export function OutreachTrackerModule({
  profile,
  codeAuditData,
  juryEvaluationData,
  data,
  bypassData,
  isLoading,
  isBypassLoading,
  applications,
  onGenerate,
  onPersonalizeBypass,
  onAddApplication,
  onUpdateStage,
  onRemoveApplication,
}: OutreachTrackerModuleProps) {
  const defaultProof =
    codeAuditData?.juryDefenseHook ||
    (juryEvaluationData
      ? `Hiring Jury ${juryEvaluationData.verdictStatus} (${juryEvaluationData.scores.overallScore}/100): ${juryEvaluationData.verdictSummary}`
      : `Built systems using ${profile.coreStack}; solved real-world concurrency & latency benchmarks instead of tutorial clones.`);

  const [mode, setMode] = useState<'referralDm' | 'coldEmail' | 'rejectionRecovery'>('referralDm');
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [targetCompany, setTargetCompany] = useState('Razorpay / High-Growth Backend Team');
  const [companyTier, setCompanyTier] = useState<'Startup' | 'Product MNC' | 'High-Growth Scaleup'>(
    'High-Growth Scaleup',
  );
  const [proofHighlight, setProofHighlight] = useState(defaultProof);
  const [rejectionContext, setRejectionContext] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState(profile.targetRole);
  const [newTier, setNewTier] = useState<ApplicationEntry['tier']>('Startup');
  const [newNote, setNewNote] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onGenerate({
      mode,
      targetRole,
      targetCompany,
      companyTier,
      proofHighlight,
      rejectionContext,
    });
  };

  const handleCopy = async (label: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API may be blocked inside nested iframes
    }
  };

  const handleAddAppSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim()) return;
    onAddApplication({
      company: newCompany.trim(),
      role: newRole.trim(),
      tier: newTier,
      stage: 'Applied',
      note: newNote.trim() || 'Sent with proof-of-work summary.',
    });
    setNewCompany('');
    setNewNote('');
  };

  return (
    <section aria-labelledby="outreach-heading" className="space-y-6">
      <div className="rounded-2xl border border-rose-500/35 bg-[#111827] p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium text-rose-300">
              Placement Survival Studio · Outreach, Referrals &amp; Rejection Recovery
            </p>
            <h2 id="outreach-heading" className="mt-1 text-2xl font-bold text-white">
              Break Through Ghosted Applications
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Turn real project metrics into crisp referral DMs or diagnose why an OA/interview fell
              short with a 72-hour recovery plan.
            </p>
          </div>

          <div
            role="group"
            aria-label="Outreach studio mode"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#090D16] p-1 shrink-0"
          >
            {(
              [
                { id: 'referralDm', label: 'Referral DM' },
                { id: 'coldEmail', label: 'Cold Email' },
                { id: 'rejectionRecovery', label: 'Rejection Fix' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  mode === opt.id
                    ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="outreach-company"
                className="block text-xs font-medium text-slate-200"
              >
                Target Company / Team
              </label>
              <input
                id="outreach-company"
                type="text"
                required
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>

            <div>
              <label htmlFor="outreach-role" className="block text-xs font-medium text-slate-200">
                Target Role
              </label>
              <input
                id="outreach-role"
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>

            <div>
              <label htmlFor="outreach-tier" className="block text-xs font-medium text-slate-200">
                Company Context
              </label>
              <select
                id="outreach-tier"
                value={companyTier}
                onChange={(e) =>
                  setCompanyTier(
                    e.target.value as 'Startup' | 'Product MNC' | 'High-Growth Scaleup',
                  )
                }
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <option value="Startup">Startup</option>
                <option value="High-Growth Scaleup">High-Growth Scaleup</option>
                <option value="Product MNC">Product MNC</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label htmlFor="outreach-proof" className="block text-xs font-medium text-slate-200">
                Your Verified Proof-of-Work Metric
              </label>
              <textarea
                id="outreach-proof"
                rows={3}
                required
                minLength={10}
                value={proofHighlight}
                onChange={(e) => setProofHighlight(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-xs leading-relaxed text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="outreach-rejection"
                className="block text-xs font-medium text-slate-200"
              >
                Rejection Email, OA Failure, or Ghosting Note (optional)
              </label>
              <textarea
                id="outreach-rejection"
                rows={3}
                value={rejectionContext}
                onChange={(e) => setRejectionContext(e.target.value)}
                placeholder="e.g., Passed 2/3 test cases in OA, rejected after system design screen, or zero reply after 3 weeks..."
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-xs leading-relaxed text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isLoading ? 'Drafting Playbook...' : 'Generate Outreach & Recovery Plan'}</span>
          </button>
        </form>
      </div>

      {isLoading && (
        <SkeletonLoader
          label="Crafting high-signal engineer outreach and 72-hour rejection recovery actions..."
          rows={4}
        />
      )}

      {!isLoading && data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-cyan-500/35 bg-[#111827] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-cyan-400">Primary Message Draft</p>
                  <h3 className="text-base font-semibold text-white">
                    {data.primaryMessage.subject}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'primary',
                      `Subject: ${data.primaryMessage.subject}\n\n${data.primaryMessage.body}`,
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090D16] px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-400 whitespace-nowrap shrink-0"
                >
                  {copiedField === 'primary' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>
              <p className="whitespace-pre-line rounded-lg border border-slate-800 bg-[#090D16] p-4 text-xs leading-relaxed text-slate-200">
                {data.primaryMessage.body}
              </p>
              <p className="text-xs text-slate-400">
                Strategy: {data.strategySummary} · Follow up after{' '}
                <span className="font-mono text-white">
                  {data.primaryMessage.followUpAfterDays} days
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">Short LinkedIn Connection Note</h3>
                <button
                  type="button"
                  onClick={() => void handleCopy('linkedin', data.alternateLinkedInNote)}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  {copiedField === 'linkedin' ? 'Copied' : 'Copy Note'}
                </button>
              </div>
              <p className="rounded-lg border border-slate-800 bg-[#090D16] p-3 text-xs text-slate-200">
                {data.alternateLinkedInNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-amber-500/35 bg-[#111827] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-amber-300">
                Rejection Root-Cause &amp; 72-Hr Fix
              </h3>
              <p className="text-xs leading-relaxed text-slate-200">
                {data.rejectionDiagnosis.likelyRootCause}
              </p>
              <div>
                <p className="text-xs font-semibold text-slate-300">72-Hour Recovery Sprint</p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-300 list-disc pl-4">
                  {data.rejectionDiagnosis.recovery72HrPlan.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-rose-500/30 bg-[#111827] p-5 space-y-2">
              <h3 className="text-sm font-semibold text-rose-300">Avoid Saying</h3>
              <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                {data.doNotSayWarnings.map((warn, idx) => (
                  <li key={idx}>{warn}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <OffCampusBypassCard
        profile={profile}
        codeAuditData={codeAuditData}
        juryEvaluationData={juryEvaluationData}
        bypassData={bypassData}
        isLoading={isBypassLoading}
        onPersonalize={onPersonalizeBypass}
      />

      <div className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Application &amp; Rejection Pipeline</h3>
            <p className="text-xs text-slate-400">
              Track real internship applications locally. Click a rejected row to diagnose gaps
              immediately.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-cyan-300">
            {applications.length} tracked applications
          </span>
        </div>

        <form onSubmit={handleAddAppSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div>
            <label htmlFor="tracker-company" className="sr-only">
              Company Name
            </label>
            <input
              id="tracker-company"
              type="text"
              required
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="Company (e.g., Zerodha, Postman)"
              className="w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
          </div>
          <div>
            <label htmlFor="tracker-role" className="sr-only">
              Role Applied
            </label>
            <input
              id="tracker-role"
              type="text"
              required
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="Role Title"
              className="w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
          </div>
          <div>
            <label htmlFor="tracker-note" className="sr-only">
              Application Note
            </label>
            <input
              id="tracker-note"
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Proof sent or stage note..."
              className="w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
          </div>
          <div className="flex gap-2">
            <select
              aria-label="Company tier"
              value={newTier}
              onChange={(e) => setNewTier(e.target.value as ApplicationEntry['tier'])}
              className="rounded-lg border border-slate-700/90 bg-[#090D16] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <option value="Startup">Startup</option>
              <option value="High-Growth Scaleup">Scaleup</option>
              <option value="Product MNC">MNC</option>
            </select>
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Track</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#090D16] px-4 py-3 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-sm font-semibold text-white">{app.company}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-cyan-300">{app.role}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="font-mono text-slate-400">{app.tier}</span>
                </div>
                <p className="text-xs text-slate-400 truncate">{app.note}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label={`Stage for ${app.company}`}
                  value={app.stage}
                  onChange={(e) => onUpdateStage(app.id, e.target.value as ApplicationStage)}
                  className="rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  {STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>

                {app.stage === 'Rejected' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('rejectionRecovery');
                      setTargetCompany(app.company);
                      setTargetRole(app.role);
                      setCompanyTier(app.tier);
                      setRejectionContext(app.note);
                    }}
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 whitespace-nowrap"
                  >
                    Diagnose Gap
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onRemoveApplication(app.id)}
                  aria-label={`Remove ${app.company}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
