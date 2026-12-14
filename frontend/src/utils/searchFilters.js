export function validateFilters({ minPrice, maxPrice, minArea, maxArea, location }) {
  const ranges = [['price', minPrice, maxPrice], ['area', minArea, maxArea]];
  for (const [label, min, max] of ranges) {
    for (const value of [min, max]) {
      if (value !== '' && value != null && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        return `Enter a valid non-negative ${label}.`;
      }
    }
    if (min !== '' && min != null && max !== '' && max != null && Number(min) > Number(max)) {
      return `Minimum ${label} must not exceed maximum ${label}.`;
    }
  }
  return (location || '').length > 150 ? 'Search text must be at most 150 characters.' : '';
}
