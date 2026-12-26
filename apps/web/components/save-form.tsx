'use client';

import { useActionState } from 'react';
import { createItemAction, type ActionState } from '@/app/actions';

const initialState: ActionState = {};

export function SaveForm() {
  const [state, formAction, pending] = useActionState(createItemAction, initialState);

  return (
    <form action={formAction} className="stack-sm">
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <label htmlFor="url" className="visually-hidden">
          Link to save
        </label>
        <input
          id="url"
          name="url"
          type="url"
          required
          className="input"
          placeholder="Paste a link to save…"
          autoComplete="off"
          defaultValue={state.value}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? 'url-error' : undefined}
        />
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
        </button>
      </div>
      {state.error ? (
        <p id="url-error" className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <p className="form-success" role="status">
        {pending ? null : state.success}
      </p>
    </form>
  );
}
