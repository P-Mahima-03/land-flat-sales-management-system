export function loanEstimate(price, deposit, rate, years) {
  const raw = [price, deposit, rate, years];
  if (raw.some(v => v == null || String(v).trim() === '')) throw new Error('Complete all loan fields.');
  const [p, d, r, y] = raw.map(Number);
  if (![p,d,r,y].every(Number.isFinite) || p <= 0 || d < 0 || d > 100 || r < 0 || r > 40 || !Number.isInteger(y) || y < 1 || y > 40) throw new Error('Enter valid loan assumptions.');
  const principal = p * (1 - d / 100), months = y * 12, monthlyRate = r / 1200;
  const monthly = monthlyRate === 0 ? principal / months : principal * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate));
  return { principal, monthly, interest: Math.max(0, monthly * months - principal), total: monthly * months };
}
