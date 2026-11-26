"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    const result = await registerAction(new FormData(e.currentTarget));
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
      <h1 className="text-3xl font-semibold">Регистрация</h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium">Имя</label>
          <Input name="name" required className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <Input name="email" type="email" required className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Пароль (мин. 8 символов)</label>
          <Input name="password" type="password" required minLength={8} className="mt-1" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Регистрируем..." : "Зарегистрироваться"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted">Уже есть аккаунт? <Link href="/login" className="underline">Войти</Link></p>
    </div>
  );
}
