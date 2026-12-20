'use client';

import { useActionState } from 'react';
import { unlockSettings, type UnlockState } from './actions';

export function UnlockForm() {
  const [state, action, pending] = useActionState<UnlockState, FormData>(unlockSettings, { error: null });
  return (
    <form action={action} className="mt-8 grid gap-3">
      <label htmlFor="settings-password" className="label">
        Settings password
      </label>
      <input id="settings-password" name="password" type="password" autoComplete="current-password" required className="h-11 rounded-sm border border-rule bg-card px-3 text-ui" />
      {state.error && (
        <p role="alert" className="text-small text-destructive-foreground">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="h-11 rounded-sm bg-primary label text-primary-foreground disabled:opacity-60">
        Open settings
      </button>
    </form>
  );
}
