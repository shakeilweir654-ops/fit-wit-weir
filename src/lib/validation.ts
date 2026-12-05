/** Pragmatic (not RFC 5322-complete) email shape check — enough to catch
 * obvious typos without rejecting valid unusual addresses. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** Accepts common phone-number formatting (digits, spaces, +, -, parens)
 * and requires a plausible number of digits (7–15, per the ITU E.164 range)
 * so obviously-wrong input like "asdf" or "123" is caught, without being
 * strict about any particular country's format. */
export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!/^[+\d][\d\s\-().]*$/.test(trimmed)) return false;
  const digitCount = trimmed.replace(/\D/g, "").length;
  return digitCount >= 7 && digitCount <= 15;
}
