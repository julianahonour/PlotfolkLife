import { dailyKey, dayIndex } from './map.mjs';

export const LOAN_TERMS = Object.freeze([
  Object.freeze({ principal: 20, fee: 2 }),
  Object.freeze({ principal: 40, fee: 4 }),
]);
export const LOAN_DAYS = 3;
export const LOAN_COOLDOWN_DAYS = 7;

export class LoanError extends Error {}
function requireThat(condition, message) {
  if (!condition) throw new LoanError(message);
}

function loanStatus(loan) {
  if (!loan) return null;
  return {
    principal: loan.principal,
    fee: loan.fee,
    openedDay: loan.openedDay,
    dueDay: loan.dueDay,
    remaining: loan.remaining,
    status: loan.remaining === 0 ? 'repaid' : loan.overdue ? 'overdue' : 'open',
  };
}

export function privateLoan(player) {
  return loanStatus(player.loan);
}

// Apply a late consequence once. The balance and fee never compound, and
// missed days never trigger a payment or a transfer.
export function advanceLoan(player, day) {
  const loan = player.loan;
  if (!loan || loan.remaining <= 0 || loan.overdue || day <= loan.dueDay) return;
  loan.overdue = true;
  player.needs.happiness = Math.max(0, player.needs.happiness - 5);
  player.journal.unshift('Your private credit agreement is overdue. Repayment is still available at Civic Hall; the balance will not grow.');
}

export function openLoan(player, principal, day, postPayment) {
  const terms = LOAN_TERMS.find(term => term.principal === principal);
  requireThat(terms, 'Choose an available fictional credit agreement.');
  requireThat(!player.loan || player.loan.remaining === 0, 'Repay your current agreement before opening another.');
  requireThat(!player.loan || dayIndex(day) - dayIndex(player.loan.openedDay) >= LOAN_COOLDOWN_DAYS,
    'The credit desk can open one agreement per seven UTC days.');
  const dueDay = dailyKey((dayIndex(day) + LOAN_DAYS) * 86400000);
  postPayment(terms.principal, 'Fictional credit advance');
  player.loan = { ...terms, openedDay: day, dueDay, remaining: terms.principal + terms.fee, overdue: false, payments: [] };
  player.journal.unshift('You signed a private credit agreement. Its terms are in your phone under Persona.');
}

export function repayLoan(player, { openedDay, amount, key }, postPayment) {
  const loan = player.loan;
  requireThat(loan && loan.openedDay === openedDay, 'This credit agreement is no longer available.');
  const replay = loan.payments.find(payment => payment.key === key);
  if (replay) {
    requireThat(replay.amount === amount, 'That credit request key was already used.');
    return;
  }
  requireThat(Number.isSafeInteger(amount) && amount > 0 && amount <= loan.remaining, 'Choose an amount within the remaining balance.');
  postPayment(-amount, 'Fictional credit repayment');
  loan.remaining -= amount;
  // The smallest payment is one coin and the largest total is 44 coins.
  // Retaining every payment key therefore stays bounded for the contract.
  loan.payments.push({ key, amount });
  if (loan.remaining === 0) {
    player.needs.happiness = Math.min(100, player.needs.happiness + 4);
    player.journal.unshift('You cleared your private credit agreement.');
  }
}
