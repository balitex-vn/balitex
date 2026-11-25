import { OfficeShell } from "@/components/layout/office-shell";

export default function OfficeLayout({ children }: { children: React.ReactNode }) {
  return <OfficeShell>{children}</OfficeShell>;
}