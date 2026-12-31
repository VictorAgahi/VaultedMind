import { jest } from '@jest/globals';
import { PATTERNS_QUIET_MS, PatternsService } from './patterns.service.js';

const now = new Date('2026-12-31T22:00:00Z');
const ago = (ms: number): Date => new Date(now.getTime() - ms);
const quiet = ago(PATTERNS_QUIET_MS + 1000);

function setup(
  changedAt: Date | null,
  computedAt: Date | null,
  eligible = true,
) {
  const none = {} as never;
  const service = new PatternsService(
    {
      findWithInsightsV2Enabled: () =>
        Promise.resolve([{ id: 'u1', canCleanNotes: () => eligible }]),
    } as never,
    { lastChangeAt: () => Promise.resolve(changedAt) } as never,
    none,
    {
      findByUserId: () =>
        Promise.resolve(computedAt ? { report: {}, computedAt } : null),
    } as never,
    none,
    none,
    none,
    none,
    none,
  );
  const compute = jest.spyOn(service, 'compute').mockResolvedValue({} as never);
  return { service, compute };
}

describe('PatternsService.computeForEligibleUsers', () => {
  it.each([
    ['the journal changed since the report', quiet, ago(86_400_000), 1],
    ['there is no report yet', quiet, null, 1],
    ['nothing changed since the report', quiet, ago(1000), 0],
    ['the user is still writing', ago(1000), ago(86_400_000), 0],
    ['the journal is empty', null, null, 0],
  ])('when %s', async (_case, changedAt, computedAt, expected) => {
    const { service, compute } = setup(changedAt, computedAt);
    await expect(service.computeForEligibleUsers(now)).resolves.toEqual({
      computed: expected,
      failed: 0,
    });
    expect(compute).toHaveBeenCalledTimes(expected);
  });

  it('skips users who did not allow the advanced analysis', async () => {
    const { service, compute } = setup(quiet, null, false);
    await service.computeForEligibleUsers(now);
    expect(compute).not.toHaveBeenCalled();
  });

  it('counts a failure without stopping', async () => {
    const { service, compute } = setup(quiet, null);
    compute.mockRejectedValue(new Error('boom'));
    await expect(service.computeForEligibleUsers(now)).resolves.toEqual({
      computed: 0,
      failed: 1,
    });
  });
});
