import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

describe('HireReadyOS Frontend App & Accessibility', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Career Confusion onboarding with WCAG landmarks and transforms into Career Clarity OS', async () => {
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

      return new Response(JSON.stringify({ error: { message: 'Unhandled' } }), { status: 404 });
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<App />);

    expect(screen.getByRole('link', { name: /skip to main content/i })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const topicInput = screen.getByLabelText(/what are you studying in college right now/i);
    expect(topicInput).toHaveValue('Arrays & Sliding Window');

    const launchBtn = screen.getByRole('button', {
      name: /transform into career clarity os/i,
    });
    fireEvent.click(launchBtn);

    await waitFor(() => {
      expect(screen.getByText(/8-Module HireReadyOS Execution Matrix/i)).toBeInTheDocument();
    });

    expect(mockFetch).toHaveBeenCalledWith('/api/discover', expect.any(Object));
    expect(mockFetch).toHaveBeenCalledWith('/api/roadmap', expect.any(Object));

    const roadmapTab = screen.getByRole('tab', { name: /2–3\. roadmap & coach/i });
    fireEvent.click(roadmapTab);

    const checkbox = await screen.findByRole('checkbox', {
      name: /mark milestone trace http connection pools as complete/i,
    });
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(checkbox).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByText(/Foundation verified/i)).toBeInTheDocument();
    });
  });
});
