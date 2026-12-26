import { redirect } from 'next/navigation';
import { clearSessionToken } from '@/lib/session';

/**
 * Pages can't change cookies while rendering, so they send a rejected session
 * here. Leaving the cookie in place would bounce /login back to /inbox forever.
 */
export async function GET() {
  await clearSessionToken();
  redirect('/login?expired=1');
}
