/** Thai 13-digit tax ID / national ID with checksum. Returns the digits or null. */
export function normalizeThaiTaxId(input: string) {
  const digits = input.replace(/[\s-]/g, "");
  if (!/^\d{13}$/.test(digits)) return null;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(digits[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(digits[12]) ? digits : null;
}
