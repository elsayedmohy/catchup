'use client';

import { useActionState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import type { ActionState } from '@/app/actions';

/** A form whose server action can fail without taking the whole page down. */
export function ActionForm({
  action,
  children,
}: {
  action: () => Promise<ActionState>;
  children: ReactNode;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <form action={formAction} className="stack-sm" style={{ alignItems: 'flex-start' }}>
      {children}
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function SubmitButton({
  pendingLabel,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { pendingLabel: string }) {
  const { pending } = useFormStatus();

  return (
    <button {...props} type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
