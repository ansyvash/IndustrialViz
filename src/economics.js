/** Volumes in cubic metres, unit prices in UAH per cubic metre. */
export function estimate(input) {
  for (const key of ['truckVolume', 'mismatchPercent', 'invoicedPrice', 'actualGradePrice', 'monthlyVolume']) {
    if (!Number.isFinite(input[key]) || input[key] < 0) {
      throw new RangeError(key + ' must be a finite nonnegative number');
    }
  }
  if (input.truckVolume === 0 || input.mismatchPercent > 100 || input.actualGradePrice > input.invoicedPrice) {
    throw new RangeError('Use a positive truck volume, mismatch up to 100%, and an actual price at or below the invoice price');
  }
  const fraction = input.mismatchPercent / 100;
  const mismatchVolume = input.truckVolume * fraction;
  const priceGap = input.invoicedPrice - input.actualGradePrice;
  const perTruck = mismatchVolume * priceGap;
  const perMonth = input.monthlyVolume * fraction * priceGap;
  return {mismatchVolume, priceGap, perTruck, perMonth, perYear: perMonth * 12};
}
