export type Gender = "" | "female" | "male" | "unspecified";

export type ProfileData = {
  full_name: string;
  first_name: string;
  last_name: string;
  gender: Gender;
  birth_date: string | null; // YYYY-MM-DD (Gregorian)
  phone: string;
  address: string;
  avatar_url: string;
  wants_tax_invoice: boolean;
  tax_name: string;
  tax_id: string;
  tax_branch: string;
  tax_address: string;
  tax_phone: string;
};

export const emptyProfile: ProfileData = {
  full_name: "",
  first_name: "",
  last_name: "",
  gender: "",
  birth_date: null,
  phone: "",
  address: "",
  avatar_url: "",
  wants_tax_invoice: false,
  tax_name: "",
  tax_id: "",
  tax_branch: "",
  tax_address: "",
  tax_phone: "",
};

export const profileColumns =
  "full_name, first_name, last_name, gender, birth_date, phone, address, avatar_url, wants_tax_invoice, tax_name, tax_id, tax_branch, tax_address, tax_phone";

export const genderLabel: Record<Gender, string> = { "": "", female: "หญิง", male: "ชาย", unspecified: "ไม่ระบุ" };

/** "2024-03-19" → "19/03/2567" (Buddhist era). */
export function formatThaiDate(iso: string | null) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${Number(y) + 543}`;
}
