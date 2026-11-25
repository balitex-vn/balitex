import { Factory, LineChart, Shield, Sparkles, Truck } from "lucide-react";
import { LoginForm } from "@/components/layout/office-shell";

const highlights = [
  {
    icon: LineChart,
    title: "Điều hành realtime",
    text: "Dashboard sản lượng, OTD, tồn kho và QC trên một màn hình.",
  },
  {
    icon: Truck,
    title: "Chuỗi cung ứng",
    text: "SO → MO → PR → PO → kho → xuất xưởng — truy xuất đầy đủ.",
  },
  {
    icon: Shield,
    title: "Phân quyền theo vai trò",
    text: "BGĐ, kế hoạch, mua hàng, kho, HR, chuyền, QC, kế toán.",
  },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-[44%] overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(37,99,235,0.4),transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(165deg,rgba(255,255,255,0.04),transparent_40%)]" />
        <div className="relative p-10 xl:p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary shadow-xl shadow-blue-950/50 ring-1 ring-white/10">
              <Factory className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Balitex</h1>
              <p className="text-sm text-slate-400">Nền tảng số hóa nhà máy may</p>
            </div>
          </div>
          <p className="mt-10 max-w-md text-lg font-medium leading-snug text-slate-200">
            Vận hành xưởng may thống nhất — từ kế hoạch đến xuất khẩu.
          </p>
          <div className="mt-12 space-y-7">
            {highlights.map((h) => (
              <div key={h.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                  <h.icon className="h-5 w-5 text-blue-200" />
                </div>
                <div>
                  <p className="font-semibold text-white">{h.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{h.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative p-10 text-xs text-slate-500 xl:p-12">
          © Balitex — Prototype UI, dữ liệu mô phỏng cho ~1.000 lao động
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 md:p-10 lg:p-12">
        <div className="w-full max-w-2xl">
          <div className="mb-8 lg:hidden">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Prototype ERP
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Balitex</h1>
            <p className="mt-1 text-muted-foreground">Đăng nhập để trải nghiệm bản demo</p>
          </div>
          <div className="surface-card p-6 md:p-8">
            <h2 className="text-xl font-bold tracking-tight">Chọn người dùng demo</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Mỗi vai trò mở đúng menu và quyền — thao tác như phần mềm thật, không cần mật khẩu.
            </p>
            <div className="mt-6">
              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}