"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth/actions";
export default function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const handle = async () => { setPending(true); const res = await logoutAction(); router.push(res?.redirectTo ?? "/"); router.refresh(); };
  return <Button variant="ghost" size="sm" onClick={handle} disabled={pending}>{pending ? "…" : "Выйти"}</Button>;
}
