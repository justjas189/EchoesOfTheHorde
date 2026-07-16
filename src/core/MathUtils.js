export function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(value, maximum));
}

export function moveTowards(current, target, maximumChange) {
  if (Math.abs(target - current) <= maximumChange) return target;
  return current + Math.sign(target - current) * maximumChange;
}
