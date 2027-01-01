// The build without Bottleneck's Redis clustering, which a browser can't use.
import Bottleneck from 'bottleneck/light';

interface QueuedRequest {
  isBackground: boolean;
  start: () => Promise<void>;
}

interface RequestOptions {
  // Let other requests go first.
  isBackground?: boolean;
  signal?: AbortSignal;
}

// The API throttles clients that send much more than this (429).
// minTime: 100ms → max 10 requests per second
// maxConcurrent: 2 → up to 2 requests in parallel
const limiter = new Bottleneck({
  minTime: 100,
  maxConcurrent: 2,
});

const waiting: QueuedRequest[] = [];

const takeNext = () => {
  const index = waiting.findIndex(request => !request.isBackground);
  return waiting.splice(Math.max(index, 0), 1)[0];
};

/**
 * Runs a request within the API's rate limit. Aborting its signal while it
 * waits drops it from the queue.
 *
 * Bottleneck can't remove a job, and one that does nothing still takes up its
 * 100ms. So its jobs aren't tied to a request: each runs whichever is next, and
 * a new request doesn't wait for the slots of aborted ones.
 */
export const enqueueRequest = <T>(
  request: () => Promise<T>,
  { isBackground = false, signal }: RequestOptions = {},
): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const onAbort = () => {
      waiting.splice(waiting.indexOf(queued), 1);
      reject(signal?.reason);
    };
    const queued: QueuedRequest = {
      isBackground,
      start: async () => {
        // From here on, aborting is up to the request itself.
        signal?.removeEventListener('abort', onAbort);
        try {
          resolve(await request());
        } catch (error) {
          reject(error);
        }
      },
    };

    signal?.addEventListener('abort', onAbort, { once: true });
    waiting.push(queued);
    limiter.schedule(async () => takeNext()?.start());
  });
