export function nextOptionIndex(key: 'ArrowDown' | 'ArrowUp', current: number, count: number, initial: number) {
  if (current < 0 || current >= count) return initial;
  return (current + (key === 'ArrowDown' ? 1 : count - 1)) % count;
}

export function highlightOption(index: number, setIndex: (index: number) => void, optionId: (index: number) => string) {
  setIndex(index);
  document.getElementById(optionId(index))?.scrollIntoView?.({ block: 'nearest' });
}
