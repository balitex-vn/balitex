"use client";

import { useState } from "react";
import { CheckCircle2, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { postApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

export default function MobileProductionPage() {
  const user = useAuthStore((s) => s.user);
  const [sizeM, setSizeM] = useState("");
  const [sizeL, setSizeL] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await postApi("production-reports", {
        moId: "mo1",
        lineId: "l1",
        userName: user?.name,
        lines: [
          { size: "M", qty: Number(sizeM) || 0 },
          { size: "L", qty: Number(sizeL) || 0 },
        ],
      });
      toast.success("Đã ghi nhận sản lượng ca");
      setSizeM("");
      setSizeL("");
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      toast.error("Gửi thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden border-0 shadow-lg ring-1 ring-border/60">
        <CardContent className="bg-gradient-to-br from-primary/10 to-transparent p-5">
          <div className="flex items-start gap-3">
            <ClipboardList className="mt-0.5 h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-bold">Báo sản lượng ca</h2>
              <p className="text-sm text-muted-foreground">MO-2025-0001 · Chuyền 01 · Áo polo</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <span>Tiến độ MO</span>
              <span>42%</span>
            </div>
            <Progress value={42} />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
        <div>
          <Label htmlFor="size-m">Size M</Label>
          <Input
            id="size-m"
            className="mt-2 h-14 text-xl font-semibold tabular-nums"
            inputMode="numeric"
            placeholder="0"
            value={sizeM}
            onChange={(e) => setSizeM(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="size-l">Size L</Label>
          <Input
            id="size-l"
            className="mt-2 h-14 text-xl font-semibold tabular-nums"
            inputMode="numeric"
            placeholder="0"
            value={sizeL}
            onChange={(e) => setSizeL(e.target.value)}
          />
        </div>
      </div>

      <Button
        size="lg"
        className="h-14 w-full text-base shadow-lg shadow-primary/20"
        disabled={loading}
        onClick={submit}
      >
        {done ? (
          <>
            <CheckCircle2 className="h-5 w-5" />
            Đã gửi
          </>
        ) : (
          "Gửi báo cáo"
        )}
      </Button>
    </div>
  );
}