import { z } from "zod";

export const documentStatusSchema = z.enum([
  "draft",
  "submitted",
  "approved",
  "rejected",
  "cancelled",
]);

export type DocumentStatus = z.infer<typeof documentStatusSchema>;

export const roleSchema = z.enum([
  "director",
  "planning",
  "procurement",
  "warehouse",
  "hr",
  "line_leader",
  "qc",
  "accounting",
]);

export type Role = z.infer<typeof roleSchema>;

export const approvalStepSchema = z.object({
  step: z.number(),
  role: roleSchema,
  action: z.enum(["pending", "approved", "rejected", "skipped"]),
  at: z.string().optional(),
  note: z.string().optional(),
});

export type ApprovalStep = z.infer<typeof approvalStepSchema>;