import { useRouter } from 'expo-router';
import { useShareIntent } from 'expo-share-intent';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Alert, AppState } from 'react-native';
import { ApiError, api, extractUrl } from './api';
import { useAuth } from './auth';
import { isRetryable, shareQueue } from './shareQueue';

interface ShareContextValue {
  /** Increments after a shared link is saved so lists can refresh. */
  refreshKey: number;
}

const ShareContext = createContext<ShareContextValue>({ refreshKey: 0 });

export function useShareRefresh(): ShareContextValue {
  return useContext(ShareContext);
}

/**
 * Watches for links shared from other apps, saves them, and gives feedback.
 * Every share goes through an on-device queue, so one that arrives while signed
 * out or offline is saved later.
 */
export function ShareProcessor({ children }: { children: ReactNode }) {
  const { hasShareIntent, shareIntent, resetShareIntent, error } = useShareIntent();
  const { token, loading, clearSession } = useAuth();
  const router = useRouter();
  const [refreshKey, setRefreshKey] = useState(0);
  const [shareCount, setShareCount] = useState(0);
  const flushing = useRef(false);
  const flushAgain = useRef(false);
  // Set by a fresh share, which must hear back even if a retry is already running.
  const announce = useRef(false);

  // Send everything in the queue. A link only leaves it once the API has saved
  // or refused it, so an outage or an expired session never loses a share.
  const flush = useCallback(async () => {
    if (!token) return;
    if (flushing.current) {
      flushAgain.current = true;
      return;
    }
    flushing.current = true;

    let saved = 0;
    const refused: string[] = [];
    let waiting: string | null = null;

    try {
      // Go round again if a link was shared just as the queue ran empty.
      do {
        flushAgain.current = false;
        let url: string | undefined;
        while ((url = (await shareQueue.list())[0])) {
          try {
            await api.createItem(token, url);
            saved += 1;
          } catch (error) {
            if (!(error instanceof ApiError) || isRetryable(error.status)) {
              if (error instanceof ApiError && error.status === 401) {
                await clearSession();
                waiting = 'Sign in again and we’ll add it to your inbox.';
              } else {
                waiting =
                  'We kept the link on this device and will try again when you reopen Catchup.';
              }
              break;
            }
            refused.push(`${url}\n${error.message}`);
          }
          await shareQueue.remove(url);
        }
      } while (flushAgain.current && !waiting);
    } catch {
      waiting = 'This device’s storage could not be read. Please share the link again.';
    } finally {
      flushing.current = false;
    }
    const announceFailure = announce.current;
    announce.current = false;

    if (saved > 0) {
      setRefreshKey((key) => key + 1);
      router.replace('/(tabs)/inbox');
    }

    if (refused.length > 0) Alert.alert('Could not save', refused.join('\n\n'));
    else if (waiting && announceFailure) Alert.alert('Not saved yet', waiting);
    else if (saved > 0) {
      Alert.alert(
        'Saved',
        saved === 1 ? 'Added to your inbox.' : `Added ${saved} links to your inbox.`,
      );
    }
  }, [token, clearSession, router]);

  // Store a fresh share at once, before we know whether there is a session: the
  // native module only holds the latest one, so waiting could lose it.
  useEffect(() => {
    if (!hasShareIntent) return;

    const url = shareIntent.webUrl ?? extractUrl(shareIntent.text);
    resetShareIntent();

    if (!url) {
      Alert.alert(
        'No link found',
        "That share didn't include a link, so there was nothing to save.",
      );
      return;
    }

    shareQueue.add(url).then(
      () => {
        announce.current = true;
        setShareCount((count) => count + 1);
      },
      () =>
        Alert.alert(
          'Could not save',
          'This device is out of storage. Free some space and share again.',
        ),
    );
  }, [hasShareIntent, shareIntent, resetShareIntent]);

  // Send waiting links after a share, after sign-in, and when the app comes back.
  useEffect(() => {
    if (loading) return;

    if (!token) {
      if (announce.current) {
        announce.current = false;
        Alert.alert('Sign in to save', "We'll add that link to your inbox after you sign in.");
        router.replace('/login');
      }
      return;
    }

    flush();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') flush();
    });
    return () => subscription.remove();
  }, [shareCount, loading, token, flush, router]);

  // Surface native module errors instead of failing silently.
  useEffect(() => {
    if (error) {
      Alert.alert('Share unavailable', error);
    }
  }, [error]);

  return <ShareContext.Provider value={{ refreshKey }}>{children}</ShareContext.Provider>;
}
