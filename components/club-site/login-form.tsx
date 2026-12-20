'use client';

import { useActionState } from 'react';
import { signIn, type LoginState } from '@/app/club-site/login/actions';
import { Button } from '@/components/ui/button';

export function ClubLoginForm({ next, labels }: { next: string; labels: { password: string; signIn: string } }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="grid gap-2 text-ui font-medium">
        {labels.password}
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          autoFocus
          aria-invalid={!!state.error}
          aria-describedby={state.error ? 'login-error' : undefined}
          className="h-12 rounded-field border border-input bg-card px-4 text-body outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {state.error && (
        <p id="login-error" role="alert" className="text-ui text-destructive-foreground">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {labels.signIn}
      </Button>
    </form>
  );
}
