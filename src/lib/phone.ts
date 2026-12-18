/** Thai phone numbers: 0 followed by 8-9 digits (e.g. 0812345678). Spaces and dashes are ignored. */
export function normalizeThaiPhone(input: string) {
  const digits = input.replace(/[\s-]/g, "").replace(/^\+66/, "0");
  return /^0\d{8,9}$/.test(digits) ? digits : null;
}
