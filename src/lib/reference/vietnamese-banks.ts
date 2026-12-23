const LABEL_SEPARATOR = " — ";

const VIETQR_BANK_LOGO_CDN = "https://cdn.vietqr.io/img";

/** Full select value + NAPAS/VietQR code (single source of truth). */
const VIETNAMESE_BANK_DEFINITIONS = [
  {
    label: "Agribank — Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam",
    vietqrCode: "VBA",
  },
  { label: "ABBANK — Ngân hàng TMCP An Bình", vietqrCode: "ABB" },
  { label: "ACB — Ngân hàng TMCP Á Châu", vietqrCode: "ACB" },
  { label: "BAB — Ngân hàng TMCP Bắc Á", vietqrCode: "BAB" },
  { label: "BVB — Ngân hàng TMCP Bản Việt", vietqrCode: "VCCB" },
  { label: "LPBank — Ngân hàng TMCP Bưu điện Liên Việt", vietqrCode: "LPB" },
  {
    label: "VietinBank — Ngân hàng TMCP Công thương Việt Nam",
    vietqrCode: "ICB",
  },
  { label: "PVcomBank — Ngân hàng TMCP Đại Chúng Việt Nam", vietqrCode: "PVCB" },
  {
    label: "BIDV — Ngân hàng TMCP Đầu tư và Phát triển Việt Nam",
    vietqrCode: "BIDV",
  },
  { label: "SeABank — Ngân hàng TMCP Đông Nam Á", vietqrCode: "SEAB" },
  { label: "MSB — Ngân hàng TMCP Hàng Hải", vietqrCode: "MSB" },
  { label: "KienlongBank — Ngân hàng TMCP Kiên Long", vietqrCode: "KLB" },
  {
    label: "Techcombank — Ngân hàng TMCP Kỹ thương Việt Nam",
    vietqrCode: "TCB",
  },
  { label: "Nam A Bank — Ngân hàng TMCP Nam Á", vietqrCode: "NAB" },
  { label: "VCB — Ngân hàng TMCP Ngoại thương Việt Nam", vietqrCode: "VCB" },
  {
    label: "HDBank — Ngân hàng TMCP Phát triển Thành phố Hồ Chí Minh",
    vietqrCode: "HDB",
  },
  { label: "OCB — Ngân hàng TMCP Phương Đông", vietqrCode: "OCB" },
  { label: "MB — Ngân hàng TMCP Quân đội", vietqrCode: "MB" },
  { label: "NCB — Ngân hàng TMCP Quốc Dân", vietqrCode: "NCB" },
  { label: "VIB — Ngân hàng TMCP Quốc tế Việt Nam", vietqrCode: "VIB" },
  { label: "SCB — Ngân hàng TMCP Sài Gòn", vietqrCode: "SCB" },
  { label: "SHB — Ngân hàng TMCP Sài Gòn - Hà Nội", vietqrCode: "SHB" },
  {
    label: "Sacombank — Ngân hàng TMCP Sài Gòn Thương Tín",
    vietqrCode: "STB",
  },
  {
    label: "PGBank — Ngân hàng TMCP Thịnh vượng và Phát triển",
    vietqrCode: "PGB",
  },
  { label: "TPBank — Ngân hàng TMCP Tiên Phong", vietqrCode: "TPB" },
  { label: "VietABank — Ngân hàng TMCP Việt Á", vietqrCode: "VAB" },
  { label: "VPBank — Ngân hàng TMCP Việt Nam Thịnh Vượng", vietqrCode: "VPB" },
  {
    label: "Eximbank — Ngân hàng TMCP Xuất Nhập khẩu Việt Nam",
    vietqrCode: "EIB",
  },
  { label: "HSBC — Ngân hàng TNHH MTV HSBC (Việt Nam)", vietqrCode: "HSBC" },
  { label: "Shinhan — Ngân hàng TNHH MTV Shinhan Việt Nam", vietqrCode: "SHBVN" },
  {
    label: "Standard Chartered — Ngân hàng TNHH MTV Standard Chartered Bank Việt Nam",
    vietqrCode: "SCVN",
  },
] as const;

/** Default bank (Vietcombank / VCB). */
export const DEFAULT_VIETCOMBANK_BANK_LABEL = VIETNAMESE_BANK_DEFINITIONS.find(
  (entry) => entry.vietqrCode === "VCB",
)!.label;

const VIETQR_LOGO_BY_LABEL: Record<string, string> = Object.fromEntries(
  VIETNAMESE_BANK_DEFINITIONS.map(({ label, vietqrCode }) => [
    label,
    `${VIETQR_BANK_LOGO_CDN}/${vietqrCode}.png`,
  ]),
);

/** Common Vietnamese banks sorted alphabetically (vi locale), stored in `bankName`. */
export const VIETNAMESE_BANK_NAMES: string[] = VIETNAMESE_BANK_DEFINITIONS.map(({ label }) => label).sort((a, b) =>
  a.localeCompare(b, "vi", { sensitivity: "base" }),
);

const KNOWN_BANK_NAMES = new Set(VIETNAMESE_BANK_NAMES);

const SHORT_BRAND_TO_LABEL: Record<string, string> = Object.fromEntries(
  VIETNAMESE_BANK_DEFINITIONS.map(({ label }) => {
    const separatorIndex = label.indexOf(LABEL_SEPARATOR);
    const short = separatorIndex === -1 ? label : label.slice(0, separatorIndex);
    return [short.toLowerCase(), label];
  }),
);

const LEGAL_NAME_TO_LABEL = Object.fromEntries(
  VIETNAMESE_BANK_NAMES.map((label) => {
    const separatorIndex = label.indexOf(LABEL_SEPARATOR);
    const legalName = separatorIndex === -1 ? label : label.slice(separatorIndex + LABEL_SEPARATOR.length);
    return [legalName, label];
  }),
);

/** Legacy mock / free-text shortcuts (e.g. "Vietcombank" → VCB row). */
const LEGACY_BRAND_ALIASES: Record<string, string> = {
  vietcombank: DEFAULT_VIETCOMBANK_BANK_LABEL,
};

export const isKnownVietnameseBankName = (bankName: string): boolean => KNOWN_BANK_NAMES.has(bankName.trim());

/** Normalizes legacy or shorthand names to the canonical label stored in DB. */
export const resolveVietnameseBankName = (bankName: string): string => {
  const trimmed = bankName.trim();
  if (!trimmed) return trimmed;
  if (KNOWN_BANK_NAMES.has(trimmed)) return trimmed;
  const legacy = LEGACY_BRAND_ALIASES[trimmed.toLowerCase()];
  if (legacy) return legacy;
  const byShort = SHORT_BRAND_TO_LABEL[trimmed.toLowerCase()];
  if (byShort) return byShort;
  return LEGAL_NAME_TO_LABEL[trimmed] ?? trimmed;
};

/** Logo URL for a bank option value; null when unknown (e.g. legacy custom text). */
export const resolveBankLogoUrl = (bankName: string): string | null => {
  const normalized = resolveVietnameseBankName(bankName);
  return VIETQR_LOGO_BY_LABEL[normalized] ?? null;
};

/** Short brand shown beside the logo (text before ` — `). */
export const formatVietnameseBankShortName = (bankName: string): string => {
  const normalized = resolveVietnameseBankName(bankName);
  const separatorIndex = normalized.indexOf(LABEL_SEPARATOR);
  if (separatorIndex === -1) {
    return normalized;
  }
  return normalized.slice(0, separatorIndex);
};