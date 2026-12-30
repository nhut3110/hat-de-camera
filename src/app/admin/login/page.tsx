"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { BrandMark } from "@/components/landing/Navbar";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        router.push("/admin");
        return;
      }

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể đăng nhập lúc này. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-ambient flex min-h-screen items-center justify-center bg-obsidian px-4 py-12 text-cream">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-cream-muted transition hover:text-chestnut"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại trang chủ Hạt Dẻ Camera
        </Link>

        <div className="glass-panel rounded-[28px] p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <h1 className="text-lg font-semibold text-cream">
                Hạt Dẻ Camera · Admin
              </h1>
              <p className="font-mono text-[11px] text-cream-muted">
                CMS SEO · Kho máy · Lịch cho thuê
              </p>
            </div>
          </div>

          {!supabaseReady ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-chestnut/35 bg-chestnut/10 p-4 text-xs leading-relaxed text-cream/90">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-chestnut">
                  <Sparkles className="h-4 w-4" />
                  Đang chạy ở Chế độ Demo cục bộ
                </div>
                Chưa cấu hình biến môi trường Supabase trong{" "}
                <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-chestnut">
                  .env.local
                </code>
                . Bạn có thể vào trải nghiệm toàn bộ Admin CMS ngay bây giờ; khi
                kết nối Supabase Auth, trang này sẽ tự bật bảo mật đăng nhập.
              </div>
              <Link
                href="/admin"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-cream py-3 text-sm font-semibold text-obsidian transition hover:bg-chestnut"
              >
                <ShieldCheck className="h-4 w-4" />
                Vào Admin ở Chế độ Demo
              </Link>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {error ? (
                <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {error}
                </div>
              ) : null}

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Email quản trị (Supabase Auth)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hatdecamera.vn"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-cream-muted">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#120F0C] px-3.5 py-2.5 text-sm text-cream outline-none focus:border-chestnut"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cream py-3 text-sm font-semibold text-obsidian transition hover:bg-chestnut disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {loading ? "Đang xác thực..." : "Đăng nhập quản trị"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
