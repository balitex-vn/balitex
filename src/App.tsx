import { BrowserRouter } from "react-router-dom";
import { AppRouter } from "@/router";
import { AuthBootstrap } from "@/components/auth/auth-bootstrap";
import { Providers } from "@/components/providers";
import { cn } from "@/lib/utils";

export function App() {
  return (
    <div className={cn("min-h-full font-sans text-[15px] leading-relaxed antialiased")}>
      <Providers>
        <BrowserRouter>
          <AuthBootstrap>
            <AppRouter />
          </AuthBootstrap>
        </BrowserRouter>
      </Providers>
    </div>
  );
}