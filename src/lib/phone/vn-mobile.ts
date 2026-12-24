/** Vietnam mobile: 10 digits, leading 0, second digit 3|5|7|8|9. */
const VN_MOBILE_RE = /^0(3|5|7|8|9)\d{8}$/;

export function digitsFromPhoneInput(raw: string): string {
  return raw.replace(/\D/g, "");
}

/** Strips input, normalizes +84 / 84 prefixes, caps at 10 local digits. */
export function normalizeVnMobileDigits(raw: string): string {
  let d = digitsFromPhoneInput(raw);
  if (d.startsWith("84")) {
    d = d.slice(2);
    if (d.length > 0 && d[0] !== "0") d = `0${d}`;
  }
  if (d.length > 0 && d[0] !== "0" && d.length <= 9) {
    d = `0${d}`;
  }
  return d.slice(0, 10);
}

export function isValidVnMobile(digits: string): boolean {
  const d = digits.replace(/\D/g, "");
  return VN_MOBILE_RE.test(d);
}

/** Display mask aligned with `placeholder.phone` (e.g. 0901 234 567). */
export function formatVnMobileDisplay(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 4) return d;
  if (d.length <= 7) return `${d.slice(0, 4)} ${d.slice(4)}`;
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
}