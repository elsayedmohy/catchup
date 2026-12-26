'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiClientError, api } from '@/lib/api';
import { clearSessionToken, getSessionToken, setSessionToken } from '@/lib/session';

export interface ActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: string;
  /** Submitted text to put back after an error: React resets forms once an action returns. */
  value?: string;
}

function toState(error: unknown): ActionState {
  if (error instanceof ApiClientError) {
    if (error.code === 'VALIDATION_ERROR' && error.details) {
      return {
        error: 'Please fix the highlighted fields.',
        fieldErrors: error.details,
      };
    }
    if (error.status === 409) {
      return { error: 'An account with that email already exists.' };
    }
    if (error.status === 401) {
      return { error: 'Invalid email or password.' };
    }
    return { error: error.message };
  }

  return { error: 'Something went wrong. Please try again.' };
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  try {
    const result = await api.register(email, password);
    await setSessionToken(result.accessToken);
  } catch (error) {
    return { ...toState(error), value: email };
  }

  redirect('/inbox');
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  try {
    const result = await api.login(email, password);
    await setSessionToken(result.accessToken);
  } catch (error) {
    return { ...toState(error), value: email };
  }

  redirect('/inbox');
}

export async function logoutAction(): Promise<void> {
  await clearSessionToken();
  redirect('/login');
}

async function requireActionToken(): Promise<string> {
  const token = await getSessionToken();
  if (!token) redirect('/login?expired=1');
  return token;
}

async function handleItemError(error: unknown): Promise<ActionState> {
  if (error instanceof ApiClientError && error.isUnauthorized) {
    await clearSessionToken();
    redirect('/login?expired=1');
  }
  return toState(error);
}

export async function createItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const token = await requireActionToken();

  const url = String(formData.get('url') ?? '').trim();
  if (!url) {
    return { error: 'Paste a link to save it.' };
  }

  let item;
  try {
    item = await api.createItem(token, url);
  } catch (error) {
    const state = await handleItemError(error);
    const reason = Object.values(state.fieldErrors ?? {}).flat().join(' ');
    return { error: reason || state.error, value: url };
  }

  revalidatePath('/inbox');
  // The API returns the existing item for a duplicate, which may be archived.
  return {
    success: item.archivedAt
      ? 'You already saved this link. It’s in your archive.'
      : 'Saved to your inbox.',
  };
}

async function changeItem(
  id: string,
  change: (token: string, id: string) => Promise<unknown>,
): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await change(token, id);
  } catch (error) {
    // 404: already deleted elsewhere, so refresh and let the stale item disappear.
    if (!(error instanceof ApiClientError && error.status === 404)) {
      return handleItemError(error);
    }
  }

  revalidatePath('/inbox');
  revalidatePath('/archive');
  revalidatePath(`/items/${id}`);
  return {};
}

export async function archiveItemAction(id: string): Promise<ActionState> {
  return changeItem(id, api.archiveItem);
}

export async function restoreItemAction(id: string): Promise<ActionState> {
  return changeItem(id, api.restoreItem);
}

/** Deletes from a list and stays on it, keeping the current page and filters. */
export async function deleteItemAction(id: string): Promise<ActionState> {
  return changeItem(id, api.deleteItem);
}

/** Deletes from the item's own page, which no longer exists afterwards. */
export async function deleteOpenItemAction(id: string): Promise<ActionState> {
  const state = await changeItem(id, api.deleteItem);
  if (state.error) return state;
  redirect('/inbox');
}

export async function deleteAccountAction(): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await api.deleteAccount(token);
  } catch (error) {
    return handleItemError(error);
  }

  await clearSessionToken();
  redirect('/login');
}
