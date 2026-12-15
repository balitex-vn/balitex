/** Fold Vietnamese text for accent-insensitive search (NFD marks + đ → d). */
export function foldVi(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}
