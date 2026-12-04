import { AUTH_DEFAULT_COUNTRY } from '@orvain/utils';
import { useState } from 'react';
import { AuthShell } from '../SignInParts/AuthShell';
import { PhoneSignInCard } from './PhoneSignInCard';

export interface PhoneSignInBlockProps {
  /** The person who signs in: the success state names them. */
  name?: string;
  /** Their email: the success state shows it for Google and Apple. */
  email?: string;
  defaultCountry?: string;
  /** Fires with how they signed in: `phone`, `passkey`, `google` or `apple`. */
  onSignedIn?: (how: string) => void;
}

/**
 * Sign in with phone, refined: the phone field with its country card, a password, Sign in that is
 * always live (it checks on press, marks what is missing and announces it), Forgot password? on the
 * label row, and Passkey, Google and Apple with their names. A wrong password keeps the typing and
 * offers Text me a code, which turns the number field into the six code cells.
 */
export function PhoneSignInBlock({ name = 'Priya Raman', email = 'priya@orvain.dev', defaultCountry = AUTH_DEFAULT_COUNTRY, onSignedIn }: PhoneSignInBlockProps) {
  const [run, setRun] = useState(0);
  return (
    <AuthShell>
      <PhoneSignInCard key={run} name={name} email={email} defaultCountry={defaultCountry} onSignedIn={onSignedIn} focusFirst={run > 0} onAgain={() => setRun((r) => r + 1)} />
    </AuthShell>
  );
}
