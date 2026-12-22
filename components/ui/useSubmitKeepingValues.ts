'use client';

import { startTransition, useCallback, type FormEvent } from 'react';

/**
 * `onSubmit` for a `<form action={formAction}>` built on `useActionState`.
 *
 * React resets a form's uncontrolled fields after an `action` submission,
 * even when the server answers with an error, so a too-short password
 * emptied Name and Email at sign-up and the live checks then blamed the
 * person for the empty fields. This handler sends the same FormData to the
 * same action itself, which React doesn't reset after. Keep `action` on the
 * form as well, so it still submits before JavaScript loads.
 */
export function useSubmitKeepingValues(formAction: (formData: FormData) => void) {
  return useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const submitter = (event.nativeEvent as SubmitEvent).submitter;
      const formData = new FormData(event.currentTarget, submitter);
      startTransition(() => formAction(formData));
    },
    [formAction],
  );
}
