import { useState } from 'react';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { clearanceByDay, type Clearance } from '../clearance';
import type { NewWithdrawal, PayoutMethod } from '../earnings.types';

/** Why more than `available` cannot go yet, in one line the partner can act on. */
function heldLine(available: number, steps: Clearance[], t: (text: string) => string) {
  const days = clearanceByDay(steps);
  const held = days.reduce((sum, day) => sum + day.amount, 0);
  const now =
    available > 0
      ? `${t('You can withdraw')} ${formatAmount(available)} ${t('now.')}`
      : t('Nothing can be withdrawn right now.');
  if (held <= 0) return now;
  const when = days.map((day) => `${formatAmount(day.amount)} ${t(day.when)}`).join(', ');
  return `${now} ${t('The rest:')} ${when} — ${t('their revision period has not ended yet.')}`;
}

type Limits = { total: number; available: number; minimum: number; clearances: Clearance[] };

/**
 * The withdrawal form's own rules: what was typed, what is wrong with it and
 * the request it becomes. The sheet only draws them, so the rules can be read
 * in one place.
 */
export function useWithdrawForm({ total, available, minimum, clearances }: Limits) {
  const t = useT();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PayoutMethod>('BKASH');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');

  const value = Number(amount);
  const isBank = method === 'BANK';

  const amountError =
    amount === ''
      ? null
      : !Number.isInteger(value) || value <= 0
        ? t('Write a whole amount')
        : value < minimum
          ? `${t('At least')} ${formatAmount(minimum)}`
          : value > total
            ? `${t('Your balance is')} ${formatAmount(total)}`
            : null;

  const held = !amountError && amount !== '' && value > available
    ? heldLine(available, clearances, t)
    : null;

  const numberError =
    !isBank && accountNumber !== '' && !/^01[3-9]\d{8}$/.test(accountNumber.trim())
      ? t('Write an 11-digit number')
      : null;

  const ready =
    amount !== '' &&
    !amountError &&
    !held &&
    !numberError &&
    accountNumber.trim() !== '' &&
    accountName.trim() !== '' &&
    (!isBank || bankName.trim() !== '');

  const request: NewWithdrawal = {
    amount: value,
    method,
    accountNumber: accountNumber.trim(),
    accountName: accountName.trim(),
    ...(isBank
      ? { bankName: bankName.trim(), ...(branchName.trim() ? { branchName: branchName.trim() } : {}) }
      : {}),
  };

  return {
    amount,
    setAmount,
    method,
    setMethod,
    accountNumber,
    setAccountNumber,
    accountName,
    setAccountName,
    bankName,
    setBankName,
    branchName,
    setBranchName,
    isBank,
    amountError,
    held,
    numberError,
    ready,
    request,
  };
}
