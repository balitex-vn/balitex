import { hiddenTableFields } from "@/lib/ui/field-labels";

const skipFormFields = new Set([
  ...hiddenTableFields,
  "approvals",
  "lines",
  "items",
  "defects",
]);

export type FormFieldKind = "text" | "number" | "boolean" | "date" | "select";

export type FormFieldDef = {
  key: string;
  kind: FormFieldKind;
  options?: { value: string; label: string }[];
  required?: boolean;
};

const selectOptions: Record<string, { value: string; label: string }[]> = {
  status: [
    { value: "draft", label: "Nháp" },
    { value: "submitted", label: "Đã gửi duyệt" },
    { value: "approved", label: "Đã duyệt" },
    { value: "rejected", label: "Từ chối" },
    { value: "cancelled", label: "Hủy" },
  ],
  type: [
    { value: "npl", label: "Nguyên phụ liệu" },
    { value: "fg", label: "Thành phẩm" },
    { value: "inline", label: "Inline QC" },
    { value: "final", label: "Final QC" },
    { value: "customer", label: "Khách hàng" },
    { value: "supplier", label: "Nhà cung cấp" },
  ],
  severity: [
    { value: "minor", label: "Nhẹ" },
    { value: "major", label: "Nặng" },
    { value: "critical", label: "Nghiêm trọng" },
  ],
  shift: [
    { value: "ca1", label: "Ca 1" },
    { value: "ca2", label: "Ca 2" },
    { value: "tang_ca", label: "Tăng ca" },
    { value: "phep", label: "Phép" },
    { value: "off", label: "Nghỉ" },
  ],
  category: [
    { value: "vải", label: "Vải" },
    { value: "phụ liệu", label: "Phụ liệu" },
    { value: "hóa chất", label: "Hóa chất" },
  ],
};

const employeeStatusOptions = [
  { value: "active", label: "Đang làm" },
  { value: "leave", label: "Nghỉ phép" },
];

const dateKeys = new Set(["createdAt", "dueDate", "deliveryDate", "endDate", "date", "at"]);
const numberKeys = new Set([
  "progress",
  "qty",
  "minQty",
  "amount",
  "unitPrice",
  "received",
  "qtyPerUnit",
]);

function inferKind(key: string, value: unknown): FormFieldKind {
  if (key === "status" && (value === "active" || value === "leave")) return "select";
  if (selectOptions[key]) return "select";
  if (typeof value === "boolean") return "boolean";
  if (numberKeys.has(key) || typeof value === "number") return "number";
  if (dateKeys.has(key)) return "date";
  return "text";
}

export function buildFormFields(
  sample: Record<string, unknown> | undefined,
  mode: "create" | "edit",
): FormFieldDef[] {
  if (!sample) {
    return [
      { key: "code", kind: "text", required: false },
      { key: "name", kind: "text", required: true },
    ];
  }

  const keys = Object.keys(sample).filter((k) => !skipFormFields.has(k));
  const order = ["code", "name", "status", "type", "active", "country", "category", "season"];
  keys.sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  return keys
    .filter((k) => mode === "edit" || k !== "id")
    .map((key) => {
      const kind = inferKind(key, sample[key]);
      const options =
        key === "status" && (sample[key] === "active" || sample[key] === "leave")
          ? employeeStatusOptions
          : selectOptions[key];
      return {
        key,
        kind,
        options,
        required: key === "name" || key === "code",
      };
    });
}

export function coerceFormValue(kind: FormFieldKind, raw: string | boolean): unknown {
  if (kind === "boolean") return Boolean(raw);
  if (kind === "number") {
    const n = Number(raw);
    return Number.isFinite(n) ? n : 0;
  }
  return raw;
}