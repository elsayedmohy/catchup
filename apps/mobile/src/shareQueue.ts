import AsyncStorage from '@react-native-async-storage/async-storage';

const PENDING_KEY = 'catchup_pending_share';

/** Older versions stored a single bare URL under the same key. */
function parse(raw: string | null): string[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [raw];
  }
}

// Every change is read-modify-write, so run them one at a time.
let tail: Promise<unknown> = Promise.resolve();

function update(change: (urls: string[]) => string[]): Promise<void> {
  const run = tail.then(async () => {
    const urls = change(parse(await AsyncStorage.getItem(PENDING_KEY)));
    if (urls.length > 0) await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(urls));
    else await AsyncStorage.removeItem(PENDING_KEY);
  });
  tail = run.catch(() => {});
  return run;
}

/** Links shared while signed out or offline, kept on the device until saved. */
export const shareQueue = {
  async list(): Promise<string[]> {
    await tail;
    return parse(await AsyncStorage.getItem(PENDING_KEY));
  },
  add: (url: string) => update((urls) => (urls.includes(url) ? urls : [...urls, url])),
  remove: (url: string) => update((urls) => urls.filter((entry) => entry !== url)),
  clear: () => update(() => []),
};

/** Worth keeping and trying again later, as opposed to a link the API refuses. */
export function isRetryable(status: number): boolean {
  return status === 0 || status === 401 || status === 408 || status === 429 || status >= 500;
}
