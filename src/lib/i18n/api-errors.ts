import { hasMessage, translate, type Locale, type MessageKey, type TranslateVars } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import type { ApiClientError } from "@/services/api-client-error";

/** Optional vars after the first colon, e.g. `api.cannotDeactivateChildUnits:3`. */
function parseApiErrorCode(raw: string): { key: MessageKey; vars?: TranslateVars } | null {
  const colon = raw.indexOf(":");
  if (colon > 0) {
    const key = raw.slice(0, colon);
    if (hasMessage(key)) {
      return { key, vars: { count: raw.slice(colon + 1) } };
    }
  }
  if (hasMessage(raw)) return { key: raw as MessageKey };
  return null;
}

const LEGACY_ERROR_MAP: Record<string, MessageKey> = {
  "Mật khẩu hiện tại không đúng": "users.changePassword.wrongCurrent",
  "Mật khẩu mới phải khác mật khẩu hiện tại": "users.changePassword.samePassword",
  "Mật khẩu mới phải có ít nhất 8 ký tự": "form.passwordMinLength",
  "Vui lòng nhập mật khẩu hiện tại": "users.changePassword.currentRequired",
  "Username is required": "api.usernameRequired",
  "Username already exists": "api.usernameExists",
  "jobGradeId is required": "api.jobGradeRequired",
  "Unknown job grade": "api.unknownJobGrade",
  "National ID already used by another employee profile": "api.nationalIdDuplicate",
  "Invalid org unit": "api.invalidOrgUnit",
  "Only a group unit can be the organization root": "api.orgOnlyGroupRoot",
  "Only one root organization unit is allowed": "api.orgSingleRoot",
  "Group root cannot have a parent": "api.orgGroupNoParent",
  "Parent cannot be the unit itself": "api.orgSelfParent",
  "Parent cannot be a descendant": "api.orgDescendantParent",
  "Parent unit not found": "api.orgParentNotFound",
  "A team cannot have child units": "api.orgTeamNoChildren",
  "Cannot delete: positions reference this job grade": "api.cannotDeleteJobGradePositions",
  "Cannot delete: job titles reference this job grade": "api.cannotDeleteJobGradeTitles",
  "Không hỗ trợ thao tác trên tài nguyên này": "api.unsupportedResource",
  "Không tìm thấy bản ghi": "api.recordNotFound",
  "Thiếu id bản ghi": "api.missingRecordId",
  "Không tải được dữ liệu": "toast.loadFailed",
  "Tạo thất bại": "toast.createFailed",
  "Cập nhật thất bại": "toast.updateFailed",
  "Xóa thất bại": "toast.deleteFailed",
};

function translateLegacy(raw: string, loc: Locale): string | null {
  const exact = LEGACY_ERROR_MAP[raw];
  if (exact) return translate(loc, exact);

  const childMatch = /^Cannot deactivate: (\d+) child units are still active$/.exec(raw);
  if (childMatch) {
    return translate(loc, "api.cannotDeactivateChildUnits", { count: childMatch[1] });
  }
  const posMatch = /^Cannot deactivate: (\d+) active positions remain under this unit$/.exec(raw);
  if (posMatch) {
    return translate(loc, "api.cannotDeactivatePositions", { count: posMatch[1] });
  }
  if (raw.startsWith("Invalid parent type for ")) {
    return translate(loc, "api.orgInvalidParentType");
  }
  return null;
}

export function translateApiError(raw: string, locale?: Locale): string {
  const loc = locale ?? useLocaleStore.getState().locale;
  const parsed = parseApiErrorCode(raw);
  if (parsed) return translate(loc, parsed.key, parsed.vars);
  const legacy = translateLegacy(raw, loc);
  if (legacy) return legacy;
  return raw;
}

function fieldLabelForApiError(field: string, t: (key: MessageKey) => string): string {
  const key = `field.${field}` as MessageKey;
  return hasMessage(key) ? t(key) : field;
}

function validationCodeLabel(code: string, t: (key: MessageKey) => string): string {
  const key = `api.validation.${code}` as MessageKey;
  return hasMessage(key) ? t(key) : code;
}

/** Human-readable message for API errors, including `details` field validation rows. */
export function formatApiClientError(
  err: ApiClientError,
  t: (key: MessageKey) => string,
  locale?: Locale,
): string {
  const base = translateApiError(err.message, locale);
  if (!err.details.length) return base;
  const parts = err.details.map(
    (row) => `${fieldLabelForApiError(row.field, t)}: ${validationCodeLabel(row.code, t)}`,
  );
  return `${base} — ${parts.join("; ")}`;
}