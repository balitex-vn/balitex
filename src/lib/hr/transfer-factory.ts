export type DerivedFactorySource = "org_path" | "org_unit" | "work_location";

type FactoryUnit = {
  id: string;
  code: string;
  name: string;
  type: string;
};

/** Lowercase and strip Vietnamese diacritics (đ → d) for loose text matching. */
export function normalizeFactoryText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const BL_TOKEN = /(?:^|[^a-z0-9])bl\s*-?\s*(\d+)(?=$|[^a-z0-9])/g;
const BAO_LINH_TOKEN = /(?:^|[^a-z0-9])(?:bao linh|baolinh)\s*-?\s*(\d+)(?=$|[^a-z0-9])/g;
const FACTORY_WORD_TOKEN = /(?:^|[^a-z0-9])(?:nha may|nhamay|nm|n\.m\.?)\s*-?\s*(\d+)(?=$|[^a-z0-9])/g;
const UNIT_CODE = /^bl\s*(\d+)(?:$|[-_/\s])/;
const OFFICE = /(?:^|[^a-z0-9])(?:van phong|vp|office)(?=$|[^a-z0-9])/;

function numbersIn(text: string, patterns: RegExp[]): Set<number> {
  const out = new Set<number>();
  for (const p of patterns) {
    for (const m of text.matchAll(p)) out.add(Number(m[1]));
  }
  return out;
}

/** Factory number from a factory org unit (code "BL6" or name "Nhà máy BL6"). */
export function factoryNumberOfUnit(unit: { code: string; name: string }): number | null {
  for (const raw of [unit.code ?? "", unit.name ?? ""]) {
    const m = /(?:^|[^a-z0-9])bl\s*0*(\d+)(?=$|[^a-z0-9])/.exec(normalizeFactoryText(raw));
    if (m) return Number(m[1]);
  }
  return null;
}

/** Factory matching a single referenced number, only if exactly one real factory has it. */
function singleFactory<T extends FactoryUnit>(factories: T[], nums: Set<number>): T | null {
  if (nums.size !== 1) return null;
  const num = [...nums][0];
  const found = factories.filter((f) => f.type === "factory" && factoryNumberOfUnit(f) === num);
  return found.length === 1 ? found[0] : null;
}

/**
 * Derive the factory of a transfer side. path is root → selected unit.
 * 1. Factory in the org unit path (the unit itself or its nearest factory ancestor).
 * 2. A unit outside factories tied to one factory by code or name, deepest first.
 * 3. Free-text work location naming one real factory.
 */
export function deriveTransferFactory<T extends FactoryUnit>(
  path: T[],
  workLocation: string | null | undefined,
  factories: T[],
): { factory: T; source: DerivedFactorySource } | null {
  for (let i = path.length - 1; i >= 0; i--) {
    if (path[i].type === "factory") return { factory: path[i], source: "org_path" };
  }

  const real = factories.filter((f) => f.type === "factory");
  for (let i = path.length - 1; i >= 0; i--) {
    const unit = path[i];
    if (unit.type === "group" || unit.type === "company") continue;
    const nums = new Set<number>();
    const code = UNIT_CODE.exec(normalizeFactoryText(unit.code ?? ""));
    if (code) nums.add(Number(code[1]));
    for (const n of numbersIn(normalizeFactoryText(unit.name ?? ""), [BL_TOKEN, BAO_LINH_TOKEN])) {
      nums.add(n);
    }
    const factory = singleFactory(real, nums);
    if (factory) return { factory, source: "org_unit" };
  }

  const text = normalizeFactoryText(workLocation ?? "");
  if (!text) return null;

  // Office locations (e.g. "Văn phòng Bảo Linh 1") are not factories.
  if (OFFICE.test(text)) return null;

  const exact = real.filter(
    (f) => normalizeFactoryText(f.name ?? "") === text || normalizeFactoryText(f.code ?? "") === text,
  );
  if (exact.length === 1) return { factory: exact[0], source: "work_location" };

  const factory = singleFactory(
    real,
    numbersIn(text, [BL_TOKEN, BAO_LINH_TOKEN, FACTORY_WORD_TOKEN]),
  );
  return factory ? { factory, source: "work_location" } : null;
}
