import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth-form';
import { isAuthenticated } from '@/lib/session';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  if (await isAuthenticated()) redirect('/inbox');
  const { expired } = await searchParams;
  return (
    <AuthForm
      mode="login"
      notice={expired ? 'Your session expired. Sign in to pick up where you left off.' : undefined}
    />
  );
}
