import { ChangeEvent, FormEvent, useState } from 'react';
import { FileUp, GitCompare } from 'lucide-react';
import type { ResumeSurgeryData, StudentProfile } from '../types/career';
import { SkeletonLoader } from './SkeletonLoader';

interface ResumeSurgeryModuleProps {
  profile: StudentProfile;
  data: ResumeSurgeryData | null;
  isLoading: boolean;
  onAnalyze: (input: {
    resumeText: string;
    targetRole: string;
    pdfFile: File | null;
  }) => Promise<void>;
}

const SAMPLE_WEAK_RESUME = `PROJECTS
- Built a Netflix Clone using React and Firebase where users can watch trailers and login.
- Created a To-Do List app in JavaScript with CRUD operations and localStorage.
- Worked on a college DBMS project using MySQL tables for library management.`;

export default function ResumeSurgeryModule({
  profile,
  data,
  isLoading,
  onAnalyze,
}: ResumeSurgeryModuleProps) {
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [resumeText, setResumeText] = useState(SAMPLE_WEAK_RESUME);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setPdfFile(null);
      return;
    }
    const isPdfMime = !file.type || file.type === 'application/pdf';
    if (!isPdfMime || !file.name.toLowerCase().endsWith('.pdf')) {
      setFileError('Only valid PDF files (.pdf) are permitted.');
      setPdfFile(null);
      e.target.value = '';
      return;
    }
    if (file.size > 50 * 1024) {
      setFileError('PDF exceeds the 50KB strict upload limit. Paste your resume text instead.');
      setPdfFile(null);
      e.target.value = '';
      return;
    }
    setPdfFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onAnalyze({ resumeText, targetRole, pdfFile });
  };

  return (
    <section aria-labelledby="resume-heading" className="space-y-6">
      <div className="rounded-2xl border border-violet-500/35 bg-[#111827] p-6">
        <p className="text-xs font-medium text-violet-300">Module 05 · Professional Identity</p>
        <h2 id="resume-heading" className="mt-1 text-2xl font-bold text-white">
          Resume Surgery — Before vs. After Redline Diff
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Paste your resume bullets or upload a compact PDF (&le; 50KB) to upgrade weak college
          project descriptions into metric-driven engineering proof.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="resume-role" className="block text-xs font-medium text-slate-200">
                Target Role for Surgery
              </label>
              <input
                id="resume-role"
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              />
            </div>

            <div>
              <label htmlFor="resume-pdf" className="block text-xs font-medium text-slate-200">
                Optional PDF Upload (max 50KB)
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <label
                  htmlFor="resume-pdf"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400"
                >
                  <FileUp className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>{pdfFile ? pdfFile.name : 'Choose PDF Resume'}</span>
                  <input
                    id="resume-pdf"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {pdfFile && (
                  <button
                    type="button"
                    onClick={() => setPdfFile(null)}
                    className="text-xs text-slate-400 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                  >
                    Clear PDF
                  </button>
                )}
              </div>
              {fileError && (
                <p role="alert" className="mt-1.5 text-xs text-rose-300">
                  {fileError}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="resume-text" className="block text-xs font-medium text-slate-200">
              Pasted Resume / Project Bullets
            </label>
            <textarea
              id="resume-text"
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your current resume experience and project bullets..."
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-xs font-mono leading-relaxed text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || (!resumeText.trim() && !pdfFile)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <GitCompare className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isLoading ? 'Running Redline Surgery...' : 'Generate Redline Diff'}</span>
          </button>
        </form>
      </div>

      {isLoading && (
        <SkeletonLoader label="Performing bullet surgery and extracting skill gaps..." rows={4} />
      )}

      {!isLoading && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-xl border border-slate-800/90 bg-[#111827] p-5">
              <h3 className="text-sm font-semibold text-white">Role Fit Assessment</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{data.roleFitSummary}</p>
            </div>
            <div className="rounded-xl border border-emerald-400/45 bg-[#111827] p-5">
              <h3 className="text-sm font-semibold text-emerald-300">Expected Screening Impact</h3>
              <p className="mt-1.5 text-sm font-medium text-white">{data.atsImpactDelta}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-semibold text-white">
              Side-by-Side Redline Diff ({data.bulletDiffs.length} Upgrades)
            </h3>
            {data.bulletDiffs.map((diff, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-slate-800/90 bg-[#111827] p-5 space-y-4"
              >
                <p className="text-xs font-medium text-cyan-300">{diff.section}</p>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-lg border border-rose-500/35 bg-rose-950/25 p-4">
                    <p className="text-xs font-semibold text-rose-300">
                      Before (Weak College Bullet)
                    </p>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-rose-100 line-through decoration-rose-400/70">
                      - {diff.beforeWeak}
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-400/40 bg-emerald-950/25 p-4">
                    <p className="text-xs font-semibold text-emerald-300">
                      After (Metric-Driven Production Framing)
                    </p>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-emerald-100">
                      + {diff.afterMetricDriven}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  Why it passes screening: {diff.engineeringRationale}
                </p>
              </article>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-6">
            <h3 className="text-base font-semibold text-white">
              Exact Missing Skills for {targetRole}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.missingSkills.map((skill, idx) => (
                <div key={idx} className="rounded-lg border border-slate-800 bg-[#090D16] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{skill.skill}</span>
                    <span
                      className={`font-mono font-medium ${
                        skill.priority === 'Critical'
                          ? 'text-rose-300'
                          : skill.priority === 'High'
                            ? 'text-amber-300'
                            : 'text-cyan-300'
                      }`}
                    >
                      {skill.priority}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">{skill.howToProveIt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
