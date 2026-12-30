import { useEffect, useRef, useState } from 'react';
import { useCountdown } from '@/hooks/useCountdown';
import { toApiFailure } from '@/lib/api-error';
import { isCompletePhone } from '../components/PhoneField';
import { useOtpLogin } from './useOtpLogin';
import type { AppUser } from '@/types/user.types';

const CODE_LENGTH = 6;
/** How long a refused code stays red before the boxes clear themselves. */
const RED_MS = 1200;

type Action = { label: string; enabled: boolean; run: () => void };

/**
 * Signing in, from the number to the code, as one flow in one sheet.
 *
 * The rules the owner's screens ask for: the number locks the moment a code
 * goes out, the button renames itself at each step, a refused code turns the
 * boxes red, clears them and hands the number back so it can be corrected,
 * and once the wait is over the same button sends a fresh code.
 */
export function useLoginFlow(onSignedIn: (user: AppUser) => void) {
  const { requestOtp, verifyOtp } = useOtpLogin();
  const wait = useCountdown();

  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeOut, setCodeOut] = useState(false);
  const [phoneUnlocked, setPhoneUnlocked] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const redTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (redTimer.current) clearTimeout(redTimer.current); }, []);

  /** The wait being over is also the number being free again. */
  const waiting = wait.isRunning;
  const canAskAgain = codeOut && !waiting && code.length === 0;

  function editPhone(next: string) {
    setPhone(next);
    setCode('');
    setInvalid(false);
    setAttemptsLeft(null);
    setError(null);
    setCodeOut(false);
  }

  function editCode(next: string) {
    setCode(next);
    setInvalid(false);
    setError(null);
  }

  async function send() {
    setError(null);
    try {
      const { retryAfterSeconds } = await requestOtp.mutateAsync({ phone });
      setCode('');
      setInvalid(false);
      setAttemptsLeft(null);
      setCodeOut(true);
      setPhoneUnlocked(false);
      wait.start(retryAfterSeconds);
    } catch (failure) {
      setError(toApiFailure(failure).message);
    }
  }

  async function verify() {
    try {
      const { user } = await verifyOtp.mutateAsync({ phone, code });
      onSignedIn(user);
    } catch (failure) {
      const { message, attemptsLeft: left } = toApiFailure(failure);
      setError(message);
      setInvalid(true);
      setAttemptsLeft(typeof left === 'number' ? left : null);
      // Red first, then a clean set of boxes and the number back in their hands.
      redTimer.current = setTimeout(() => {
        setInvalid(false);
        setCode('');
        setPhoneUnlocked(true);
      }, RED_MS);
    }
  }

  const action: Action = !codeOut || canAskAgain
    ? { label: 'Send OTP', enabled: isCompletePhone(phone), run: send }
    : code.length === 0
      ? { label: 'OTP Sent', enabled: false, run: () => undefined }
      : { label: 'Confirm', enabled: code.length === CODE_LENGTH, run: verify };

  return {
    phone,
    code,
    editPhone,
    editCode,
    codeOut,
    invalid,
    attemptsLeft,
    error,
    action,
    busy: requestOtp.isPending || verifyOtp.isPending,
    phoneEditable: !codeOut || phoneUnlocked || canAskAgain,
    countdown: waiting ? wait.label : null,
    resend: send,
  };
}
