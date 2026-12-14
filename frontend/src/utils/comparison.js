const squareFootFactors = { SQ_FT: 1, SQ_YARDS: 9, ACRES: 43560, CENTS: 435.6, GUNTAS: 1089 };

export function areaInSquareFeet(property) {
  const land = property?.landDetails;
  const amount = Number(property?.propertyType === 'LAND' ? land?.landArea : property?.flatDetails?.totalAreaSqFt);
  const factor = property?.propertyType === 'LAND' ? squareFootFactors[land?.areaUnit] : 1;
  return Number.isFinite(amount) && amount > 0 && factor ? amount * factor : null;
}

export function unitPrice(property) {
  const area = areaInSquareFeet(property);
  const price = Number(property?.price);
  return property?.price != null && area && Number.isFinite(price) && price >= 0 ? price / area : null;
}

export function displayNumber(value, maximumFractionDigits = 2) {
  return value == null || !Number.isFinite(value) ? 'Not provided' : value.toLocaleString('en-IN', { maximumFractionDigits });
}
