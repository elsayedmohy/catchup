'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction, registerAction, type ActionState } from '@/app/actions';
import { ThemeToggle } from './theme-toggle';

const initialState: ActionState = {};

export function AuthForm({ mode, notice }: { mode: 'login' | 'register'; notice?: string }) {
  const action = mode === 'login' ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="auth-wrap">
      <div className="panel auth-card stack">
        <span className="tape tape-center" aria-hidden="true" />
        <div className="spread">
          <span className="brand">
            <span className="brand-mark" aria-hidden="true">
              C
            </span>
            Catchup
          </span>
          <ThemeToggle />
        </div>

        <div>
          <h1>{mode === 'login' ? 'Welcome back' : 'Create your library'}</h1>
          <p className="muted">
            {mode === 'login'
              ? 'Sign in to reach everything you saved.'
              : 'One place for every link you meant to come back to.'}
          </p>
          <p className="hand" style={{ fontSize: '1.5rem', marginTop: 'var(--space-2)', transform: 'rotate(-2deg)' }}>
            save once, find anywhere →
          </p>
        </div>

        <form action={formAction} className="stack" noValidate>
          {notice && !state.error ? (
            <p className="notice" role="status">
              {notice}
            </p>
          ) : null}
          {state.error ? (
            <p className="form-error" role="alert">
              {state.error}
            </p>
          ) : null}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input"
              placeholder="you@example.com"
              maxLength={255}
              defaultValue={state.value}
              aria-invalid={state.fieldErrors?.Email ? true : undefined}
              aria-describedby={state.fieldErrors?.Email ? 'email-error' : undefined}
            />
            {state.fieldErrors?.Email ? (
              <span id="email-error" className="field-error">
                {state.fieldErrors.Email.join(' ')}
              </span>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'register' ? 8 : undefined}
              aria-invalid={state.fieldErrors?.Password ? true : undefined}
              className="input"
              placeholder={mode === 'register' ? 'At least 8 characters' : '••••••••'}
              aria-describedby={state.fieldErrors?.Password ? 'password-error' : undefined}
            />
            {state.fieldErrors?.Password ? (
              <span id="password-error" className="field-error">
                {state.fieldErrors.Password.join(' ')}
              </span>
            ) : null}
          </div>

          <button type="submit" className="button button-primary" disabled={pending}>
            {pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="muted">
          {mode === 'login' ? (
            <>
              No account yet? <Link href="/register">Create one</Link>
            </>
          ) : (
            <>
              Already have an account? <Link href="/login">Sign in</Link>
            </>
          )}
        </p>

        <p className="muted" style={{ fontSize: '0.8rem' }}>
          By continuing you agree to the <Link href="/terms">terms</Link> and{' '}
          <Link href="/privacy">privacy policy</Link>.
        </p>
      </div>
    </div>
  );
}
