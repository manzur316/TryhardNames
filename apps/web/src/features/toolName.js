// Only pass short nicknames between tools, never a full bio or arbitrary route state.
export function toolNameFromState(value) {
  return typeof value === 'string' && value.length <= 32 && /^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*$/u.test(value)
    ? value : undefined;
}
