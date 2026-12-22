// No viewer identifier or persistent marker. Count at most one exposure per
// appearance of the homepage, even when the generator replaces its text.
export function observeEntry(actions, seen) {
  if (!actions || typeof IntersectionObserver === 'undefined') return;
  let timer;
  let inView = false;
  let stopped = false;
  function visibility() {
    clearTimeout(timer);
    if (stopped || !inView || document.visibilityState !== 'visible') return;
    timer = setTimeout(() => {
      if (stopped || !inView || document.visibilityState !== 'visible') return;
      stop();
      seen();
    }, 750);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      visibility();
    }
  }, { threshold: [0.5] });
  function stop() {
    stopped = true;
    clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', visibility);
  }
  observer.observe(actions);
  document.addEventListener('visibilitychange', visibility);
  return stop;
}
