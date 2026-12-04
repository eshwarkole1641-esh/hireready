import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

describe('HireReadyOS Frontend App, Profile, Code Audit, Outreach & Accessibility', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage?.clear();
  });

  it('opens free-to-use Dashboard with sprints, Profile edits, Code Proof Lab, Outreach, and Roadmap Coach', async () => {
    const mockFetch = vi.fn(async (url: RequestInfo | URL) => {
      const urlStr = String(url);
      if (urlStr.includes('/api/discover')) {
        return new Response(
          JSON.stringify({
            cached: false,
            data: {
              topicSummary: 'Sliding windows bound API gateway request budgets.',
              blindGrindTrap: 'Solving LeetCode without rate-limiter concurrency context.',
              productionUseCases: [
                {
                  companyContext: 'Cloud Gateway',
                  systemProblem: 'Prevent tenant spikes',
                  howTopicSolvesIt: 'Redis ZSET sliding window',
                  measurableImpact: '99.9% SLA',
                },
              ],
              careerPaths: [
                {
                  track: 'Core Engineering',
                  roleTitle: 'Backend Systems Engineer',
                  dayInTheLife: ['Optimize latency'],
                  coreProductionSkills: ['Node.js', 'Redis'],
                  salaryBandIndia: '15-25 LPA',
                },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('/api/roadmap')) {
        return new Response(
          JSON.stringify({
            cached: false,
            data: {
              goalSummary: 'Backend Software Engineer Clarity Plan',
              reverseStrategy: 'Start from observability and concurrency evidence.',
              milestones: [
                {
                  id: 'm1',
                  phase: 'Foundations (The Why)',
                  title: 'Trace HTTP Connection Pools',
                  whyItMatters: 'Avoid socket exhaustion.',
                  actionableDeliverable: 'Pool benchmark doc',
                  estimatedHours: 5,
                },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('/api/agent-coach')) {
        return new Response(
          JSON.stringify({
            cached: false,
            data: {
              statusHeadline: 'Foundation verified',
              tacticalAdvice: 'Proceed to Redis Lua atomicity.',
              verificationChecklist: ['Commit benchmark output'],
              recommendedMicroTask: 'Add Vitest concurrency test',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('/api/code-audit')) {
        return new Response(
          JSON.stringify({
            cached: false,
            data: {
              overallScore: 91,
              verdictLabel: 'Production-Leaning',
              summary: 'Atomic Lua script needed for multi-pod quota accuracy.',
              metrics: {
                codeQuality: 89,
                securityHygiene: 94,
                testingRigor: 84,
                architectureDepth: 92,
                aiOriginality: 95,
              },
              topFindings: [
                {
                  category: 'Concurrency',
                  severity: 'Critical',
                  issue: 'Separate GET and INCR calls race under concurrent load.',
                  concreteFix: 'Use atomic Redis Lua script.',
                  codePatch: 'redis.call("INCR", KEYS[1])',
                },
              ],
              readmeUpgradeSummary: 'Add p99 latency load-test metrics.',
              juryDefenseHook: 'Redis Lua atomicity under 10k concurrent requests.',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('/api/outreach')) {
        return new Response(
          JSON.stringify({
            cached: false,
            data: {
              strategySummary: 'Lead with verified Lua rate limiter benchmark.',
              primaryMessage: {
                subject: 'Backend Intern · Built atomic Redis rate limiter',
                body: 'Built and benchmarked an atomic Lua limiter for Node.js microservices.',
                followUpAfterDays: 4,
              },
              alternateLinkedInNote: 'Hi! Built an atomic Redis rate limiter and admire your team.',
              rejectionDiagnosis: {
                likelyRootCause: 'Generic bullets without concurrency benchmarks.',
                gapsIdentified: ['Load test telemetry'],
                recovery72HrPlan: ['Publish p99 k6 benchmark'],
              },
              doNotSayWarnings: ['Skip generic passion claims without code proof.'],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ error: { message: 'Unhandled' } }), { status: 404 });
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<App />);

    expect(screen.getByRole('link', { name: /skip to main content/i })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /welcome back, alex/i })).toBeInTheDocument();

    // Test interactive Today's Execution Sprint on Dashboard
    const sprintCheckboxes = screen.getAllByRole('checkbox');
    fireEvent.click(sprintCheckboxes[0]);
    expect(sprintCheckboxes[0]).toHaveAttribute('aria-checked', 'true');

    // Test My Profile editing & persistence
    fireEvent.click(screen.getByRole('button', { name: /^my profile$/i }));
    const nameInput = await screen.findByLabelText(/display name/i);
    fireEvent.change(nameInput, { target: { value: 'Rohan' } });

    const newSkillInput = screen.getByLabelText(/add a technical skill/i);
    fireEvent.change(newSkillInput, { target: { value: 'Kafka' } });
    fireEvent.click(screen.getByRole('button', { name: /add skill/i }));

    fireEvent.click(screen.getByRole('button', { name: /^save profile$/i }));
    expect(screen.getByText(/saved locally/i)).toBeInTheDocument();

    // Return to Dashboard and verify updated name & Generate Career Plan
    fireEvent.click(screen.getByRole('button', { name: /^dashboard$/i }));
    expect(
      await screen.findByRole('heading', { name: /welcome back, rohan/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /generate my career plan/i }));

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/discover', expect.any(Object));
      expect(mockFetch).toHaveBeenCalledWith('/api/roadmap', expect.any(Object));
    });

    // Navigate to Code Proof Lab and run audit
    fireEvent.click(screen.getByRole('button', { name: /^code proof lab$/i }));
    fireEvent.click(screen.getByRole('button', { name: /run engineering audit/i }));
    expect(await screen.findByText(/production-leaning/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: /code quality/i })).toBeInTheDocument();

    // Navigate to Outreach & Tracker and test outreach generation + Tier-2/3 & Low-CGPA Bypass Playbook
    fireEvent.click(screen.getByRole('button', { name: /^outreach & tracker$/i }));
    expect(
      screen.getByRole('heading', { name: /tier-2\/3 & low-cgpa bypass playbook/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/spot real startup friction/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /generate outreach & recovery plan/i }));
    expect(
      await screen.findByText(/Backend Intern · Built atomic Redis rate limiter/i),
    ).toBeInTheDocument();

    // Navigate to My Roadmap and toggle milestone -> triggers Career Agent
    fireEvent.click(screen.getByRole('button', { name: /^my roadmap$/i }));
    const checkbox = await screen.findByRole('checkbox', {
      name: /mark milestone trace http connection pools as complete/i,
    });
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(checkbox).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByText(/Foundation verified/i)).toBeInTheDocument();
    });
  });

  it('switches independent Semester Crunch Mode micro-sprints and personalizes CGPA Bypass Playbook in Opportunities', async () => {
    const mockFetch = vi.fn(async (url: RequestInfo | URL) => {
      const urlStr = String(url);
      if (urlStr.includes('/api/outreach')) {
        return new Response(
          JSON.stringify({
            cached: false,
            data: {
              strategySummary: 'Bypass CGPA filters with a verified webhook retry mini-PR.',
              primaryMessage: {
                subject: '4-Line Founder Proof DM',
                body: 'Hi Founder — shipped a minimal TypeScript retry fix with 2 Vitest specs for your public SDK.',
                followUpAfterDays: 3,
              },
              alternateLinkedInNote: 'Hi! Sent a small SDK retry fix with tests.',
              rejectionDiagnosis: {
                likelyRootCause: 'Tier-2/3 campus resumes get filtered before engineers see code.',
                gapsIdentified: ['Direct PR link'],
                recovery72HrPlan: [
                  'Isolate 1 latency bottleneck in target startup repo',
                  'Push clean PR with 2 edge-case tests',
                  'DM CTO with diff link and p99 numbers',
                ],
              },
              doNotSayWarnings: ['Do not mention CGPA constraints in your opening line.'],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ error: { message: 'Unhandled' } }), { status: 404 });
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<App />);

    // Verify Regular Week mode initially active with 3 regular tasks
    const regularBtn = screen.getByRole('button', { name: /regular week \(2h\/day\)/i });
    const crunchBtn = screen.getByRole('button', {
      name: /exam \/ lab crunch \(25m micro-sprint\)/i,
    });
    expect(regularBtn).toHaveAttribute('aria-pressed', 'true');
    expect(crunchBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/audit one github repo readme/i)).toBeInTheDocument();

    // Switch to Exam / Lab Crunch Mode and confirm separate preset micro-tasks
    fireEvent.click(crunchBtn);
    expect(crunchBtn).toHaveAttribute('aria-pressed', 'true');
    expect(regularBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/review 1 system design trade-off/i)).toBeInTheDocument();
    expect(screen.queryByText(/audit one github repo readme/i)).not.toBeInTheDocument();

    // Toggle first crunch micro-task and verify Regular Week tasks stay independent
    const crunchCheckboxes = screen.getAllByRole('checkbox');
    fireEvent.click(crunchCheckboxes[0]);
    expect(crunchCheckboxes[0]).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(regularBtn);
    const regularCheckboxes = screen.getAllByRole('checkbox');
    expect(regularCheckboxes[0]).toHaveAttribute('aria-checked', 'false');

    // Navigate to Opportunities and test instant + AI-personalized CGPA Bypass Playbook
    fireEvent.click(screen.getByRole('button', { name: /^opportunities$/i }));
    expect(
      screen.getByRole('heading', { name: /tier-2\/3 & low-cgpa bypass playbook/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/starter 4-line founder dm/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /personalize playbook with ai/i }));

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/outreach', expect.any(Object));
      expect(screen.getByText(/ai-personalized 4-line founder dm/i)).toBeInTheDocument();
      expect(
        screen.getByText(/bypass cgpa filters with a verified webhook retry mini-pr/i),
      ).toBeInTheDocument();
    });
  });
});
