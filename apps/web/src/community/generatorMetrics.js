// The first three actions are always measurable, including copy/save of the
// initial suggestion. Only an explicit generation can begin the ordered path.
// Reaching a step counts both the action and its milestone in one RPC.
const steps = new Map([
  ['home_generate', [0, 'home_generate_start']],
  ['home_copy', [1, 'home_copy_after_generate']],
  ['home_save', [2, 'home_save_after_copy']],
  ['home_passport_open', [3, 'home_passport_after_save']],
  ['nav_passport_open', [3, 'nav_passport_after_save']],
]);
const key = 'tn-generator-progress';
const duration = 30 * 60 * 1000;
const day = 24 * 60 * 60 * 1000;

export const isGeneratorAction = event => steps.has(event);

// No name, account, or visitor identifier. Progress is specific to this tab
// and expires at the earlier of 30 minutes from the first action or UTC midnight.
function progress(now) {
  try {
    const [start, stage] = (sessionStorage.getItem(key) || '').split(':').map(Number);
    if (Number.isInteger(stage) && stage >= 1 && stage <= 4 && start <= now && now - start < duration
        && Math.floor(start / day) === Math.floor(now / day)) return { start, stage };
    return { start: now, stage: 0 };
  } catch {
    return null; // No tab storage. Keep the raw action separate from ordered counts.
  }
}

export function createGeneratorRecorder(send) {
  // Serialize confirmations so that a failed start cannot create a conversion.
  let pending = Promise.resolve();
  let minute;
  let repeats = 0;
  return function record(event, now = Date.now()) {
    if (!steps.has(event)) return;
    pending = pending.then(async () => {
      const current = progress(now);
      const [required, milestone] = steps.get(event);
      if (current?.stage === required) {
        if (await send(milestone)) sessionStorage.setItem(key, current.start + ':' + (required + 1));
        return;
      }
      // Leave room in the shared 60/minute metrics budget for Passport and
      // ordered steps, even when someone repeatedly generates batches.
      if (required < 3) {
        if (minute !== Math.floor(now / 60000)) {
          minute = Math.floor(now / 60000);
          repeats = 0;
        }
        if (++repeats > 30) return;
      }
      await send(event);
    }).catch(() => { /* Optional measurement must never block the next action. */ });
    return pending;
  };
}
