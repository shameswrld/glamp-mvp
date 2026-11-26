"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function DeleteGlampingButton({ glampingId }: { glampingId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Удалить этот глэмпинг? Все юниты, сезоны и брони будут удалены.")) return;
    setDeleting(true);
    const res = await fetch(`/api/owner/glampings/${glampingId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/owner/glampings");
      router.refresh();
    } else {
      alert("Не удалось удалить, попробуйте ещё раз");
      setDeleting(false);
    }
  };

  return (
    <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
      {deleting ? "Удаляем..." : "Удалить"}
    </Button>
  );
}
