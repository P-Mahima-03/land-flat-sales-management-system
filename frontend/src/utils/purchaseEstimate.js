export function estimatePurchase(price, depositPercent, registrationPercent, otherCosts = 0) {
  const values = [price, depositPercent, registrationPercent, otherCosts].map(Number);
  if (values.some(value => !Number.isFinite(value) || value < 0)) throw new Error('Enter valid non-negative amounts');
  const [amount, deposit, registration, extras] = values;
  if (deposit > 100 || registration > 100) throw new Error('Percentages cannot exceed 100');
  const upfront = Math.round(amount * deposit) / 100;
  const registrationCost = Math.round(amount * registration) / 100;
  return { upfront, registrationCost, remaining: amount - upfront, total: amount + registrationCost + extras,
    initialCash: upfront + registrationCost + extras };
}
