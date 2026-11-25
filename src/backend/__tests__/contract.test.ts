import { createMemoryBackend } from '../memory';
import type { Backend } from '../types';

/**
 * Behaviour every Backend must have. Run it against any new implementation
 * (e.g. a Supabase adapter against a test project) before switching to it.
 */
export function backendContract(name: string, make: () => Backend) {
  describe(`${name} backend contract`, () => {
    let b: Backend;
    beforeEach(() => {
      b = make();
    });

    it('stores monitor events once per id and lists them by time', async () => {
      const e = (id: string, timestamp: number) => ({
        id,
        activityName: 'limit.g1',
        eventType: 'eventDidReachThreshold' as const,
        eventName: 'usage:10',
        timestamp,
      });
      expect(await b.monitorEvents.insert([e('a', 20), e('b', 10)])).toBe(2);
      expect(await b.monitorEvents.insert([e('a', 20)])).toBe(0);
      expect((await b.monitorEvents.list({ since: 0 })).map((x) => x.timestamp)).toEqual([10, 20]);
      expect(await b.monitorEvents.list({ since: 15 })).toHaveLength(1);
    });

    it('returns only new shield presses and remembers handled ones', async () => {
      const p = {
        button: 'secondary' as const,
        timestamp: 5,
        target: null,
        activityName: 'limit.g1',
      };
      const [added] = await b.shieldPresses.insert([p]);
      expect(await b.shieldPresses.insert([p])).toEqual([]);
      await b.shieldPresses.markHandled(added.id);
      expect((await b.shieldPresses.list({ since: 0 }))[0].handled).toBe(true);
    });

    it('records unlocks', async () => {
      await b.unlocks.insert({ groupId: 'g1', mode: 'medium', kind: 'unlock', timestamp: 7 });
      expect(await b.unlocks.list({ since: 0 })).toEqual([
        { groupId: 'g1', mode: 'medium', kind: 'unlock', timestamp: 7 },
      ]);
    });

    it('closes open enforcement gaps on upsert and keeps open ones listed', async () => {
      await b.enforcementGaps.upsert([{ from: 100, to: null, reason: 'stoppedByUser' }]);
      expect(await b.enforcementGaps.list({ since: 10_000 })).toHaveLength(1);
      await b.enforcementGaps.upsert([{ from: 100, to: 200, reason: 'stoppedByUser' }]);
      expect(await b.enforcementGaps.list({ since: 10_000 })).toHaveLength(0);
      expect(await b.enforcementGaps.list({ since: 150 })).toEqual([
        { from: 100, to: 200, reason: 'stoppedByUser' },
      ]);
    });

    it('keeps purchases in time order', async () => {
      await b.purchases.insert({
        itemId: 'rug-round',
        currency: 'money',
        price: 1600,
        timestamp: 9,
      });
      await b.purchases.insert({
        itemId: 'plant-small',
        currency: 'money',
        price: 300,
        timestamp: 3,
      });
      expect(await b.purchases.list()).toEqual([
        { itemId: 'plant-small', currency: 'money', price: 300, timestamp: 3 },
        { itemId: 'rug-round', currency: 'money', price: 1600, timestamp: 9 },
      ]);
    });

    it('lists app sessions that end after `since`', async () => {
      await b.appSessions.insert({ start: 100, end: 160 });
      await b.appSessions.insert({ start: 10, end: 40 });
      expect(await b.appSessions.list({ since: 0 })).toEqual([
        { start: 10, end: 40 },
        { start: 100, end: 160 },
      ]);
      expect(await b.appSessions.list({ since: 50 })).toEqual([{ start: 100, end: 160 }]);
    });

    it('resets everything', async () => {
      await b.unlocks.insert({ groupId: 'g1', mode: 'soft', kind: 'unlock', timestamp: 1 });
      await b.purchases.insert({ itemId: 'radio', currency: 'money', price: 900, timestamp: 1 });
      await b.reset();
      expect(await b.unlocks.list({ since: 0 })).toEqual([]);
      expect(await b.purchases.list()).toEqual([]);
    });
  });
}

backendContract('memory', createMemoryBackend);
