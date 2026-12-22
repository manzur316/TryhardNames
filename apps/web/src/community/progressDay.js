const dayMs = 86_400_000;

// A sleeping tab can miss several days. Request one current snapshot, never
// replay missed actions. The server decides which UTC period is eligible.
export function watchProgressDay(sync, busy, clock = window, page = document, now = Date.now) {
  let day = Math.floor(now() / dayMs);
  let timer;
  let stopped = false;

  function check() {
    if (stopped) return;
    clock.clearTimeout(timer);
    if (page.hidden) return;
    const time = now();
    const current = Math.floor(time / dayMs);
    if (current !== day) {
      if (busy()) {
        timer = clock.setTimeout(check, 1000);
        return;
      }
      day = current;
      sync();
    }
    timer = clock.setTimeout(check, (current + 1) * dayMs - time);
  }

  page.addEventListener('visibilitychange', check);
  clock.addEventListener('focus', check);
  clock.addEventListener('pageshow', check);
  check();
  return () => {
    stopped = true;
    clock.clearTimeout(timer);
    page.removeEventListener('visibilitychange', check);
    clock.removeEventListener('focus', check);
    clock.removeEventListener('pageshow', check);
  };
}
