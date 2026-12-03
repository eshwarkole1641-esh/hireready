import type { ReadinessSnapshot } from '../types/career';

export interface ClientReadinessInput {
  totalMilestones: number;
  completedMilestones: number;
  juryAverageScore: number | null;
  completedModulesCount: number;
}

/**
 * Mirrors server-side Industry Readiness calculation for instant optimistic UI updates.
 */
export function computeClientReadiness(input: ClientReadinessInput): ReadinessSnapshot {
  const safeTotal = Math.max(0, input.totalMilestones);
  const safeCompleted = Math.min(Math.max(0, input.completedMilestones), safeTotal);
  const roadmapRatio = safeTotal > 0 ? safeCompleted / safeTotal : 0;
  const roadmapPoints = Math.round(roadmapRatio * 45);

  const clampedJury =
    input.juryAverageScore !== null && Number.isFinite(input.juryAverageScore)
      ? Math.min(Math.max(0, input.juryAverageScore), 100)
      : 0;
  const juryPoints = Math.round((clampedJury / 100) * 35);

  const clampedCoverage = Math.min(Math.max(0, input.completedModulesCount), 8);
  const coveragePoints = Math.round((clampedCoverage / 8) * 20);

  const score = Math.min(100, roadmapPoints + juryPoints + coveragePoints);

  let tier: ReadinessSnapshot['tier'] = 'Foundation';
  if (score >= 80) {
    tier = 'Production-Ready';
  } else if (score >= 60) {
    tier = 'Interview-Ready';
  } else if (score >= 30) {
    tier = 'Builder';
  }

  const unlockedGates: string[] = ['Open-Source Good First Issues'];
  if (score >= 35) {
    unlockedGates.push('National & Domain Hackathons');
  }
  if (score >= 60) {
    unlockedGates.push('Startup Engineering Internships');
  }
  if (score >= 80) {
    unlockedGates.push('Product & Systems Full-Time Roles');
  }

  return {
    score,
    tier,
    breakdown: {
      roadmapPoints,
      juryPoints,
      coveragePoints,
    },
    unlockedGates,
  };
}
