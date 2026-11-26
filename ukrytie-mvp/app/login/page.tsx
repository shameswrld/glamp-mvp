"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    const result = await loginAction(new FormData(e.currentTarget));
    if (result && "error" in result) {
      setError(result.error as string);
      setPending(false);
    } else if (result && "success" in result) {
      router.push(result.redirectTo);
      router.refresh();
    }
  };

  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-3xl font-semibold">Вход</h1>
      <p className="mt-2 text-sm text-muted">Демо: owner@ukrytie.ru / password123</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium">Email</label>
          <Input name="email" type="email" required className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Пароль</label>
          <Input name="password" type="password" required className="mt-1" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending} className="w-full">{pending ? "Входим..." : "Войти"}</Button>
      </form>
      <p className="mt-4 text-sm text-muted">Нет аккаунта? <Link href="/register" className="underline">Регистрация</Link></p>
    </div>
  );
}
