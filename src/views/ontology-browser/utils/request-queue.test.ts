import { enqueueRequest } from './request-queue';

const deferred = () => {
  let resolve = () => {};
  const promise = new Promise<void>(r => (resolve = r));
  return { promise, resolve };
};

describe('enqueueRequest', () => {
  it('passes on the result or the error of the request', async () => {
    await expect(enqueueRequest(async () => 5)).resolves.toBe(5);
    await expect(
      enqueueRequest(async () => {
        throw new Error('429');
      }),
    ).rejects.toThrow('429');
  });

  it('runs background requests after the others, each in order', async () => {
    const order: string[] = [];
    const add = (name: string, isBackground = false) =>
      enqueueRequest(async () => order.push(name), { isBackground });

    await Promise.all([
      add('background 1', true),
      add('background 2', true),
      add('first'),
      add('second'),
    ]);

    expect(order).toEqual(['first', 'second', 'background 1', 'background 2']);
  });

  it('never runs a request that was aborted beforehand', async () => {
    const controller = new AbortController();
    controller.abort();
    const request = jest.fn();

    await expect(
      enqueueRequest(request, { signal: controller.signal }),
    ).rejects.toBe(controller.signal.reason);
    expect(request).not.toHaveBeenCalled();
  });

  it('does not make new requests wait for aborted ones', async () => {
    // Fill both slots, so that everything after them has to wait.
    const running = [deferred(), deferred()];
    const busy = running.map(({ promise }) => enqueueRequest(() => promise));

    const controller = new AbortController();
    const outdated = jest.fn();
    const aborted = Array.from({ length: 30 }, () =>
      enqueueRequest(outdated, { signal: controller.signal }),
    );
    const results = Promise.allSettled(aborted);
    controller.abort();
    expect((await results).every(({ status }) => status === 'rejected')).toBe(
      true,
    );

    const start = Date.now();
    const wanted = enqueueRequest(async () => 'done');
    running.forEach(({ resolve }) => resolve());
    await Promise.all(busy);

    await expect(wanted).resolves.toBe('done');
    expect(outdated).not.toHaveBeenCalled();
    // 30 slots of 100ms would take 3 seconds.
    expect(Date.now() - start).toBeLessThan(1000);
  });
});
