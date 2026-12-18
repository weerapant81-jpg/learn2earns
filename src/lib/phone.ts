/**
 * Thai phone numbers, stored as 0XXXXXXXXX. Accepts 0812345678, 812345678 (after a +66 prefix)
 * or +66812345678. Spaces and dashes are ignored.
 */
export function normalizeThaiPhone(input: string) {
  let digits = input.replace(/[\s-]/g, "").replace(/^\+?66/, "0");
  if (/^[1-9]\d{7,8}$/.test(digits)) digits = `0${digits}`;
  return /^0\d{8,9}$/.test(digits) ? digits : null;
}
