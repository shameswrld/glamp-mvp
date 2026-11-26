import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import LogoutButton from "./logout-button";
import ThemeToggle from "./theme-toggle";

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="group flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-fg">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
              <path d="M12 3 3 20h18L12 3Zm0 4.4L17.2 18H6.8L12 7.4Z" />
            </svg>
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">Мох</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/search" className="hidden rounded-md px-3 py-2 text-sm text-foreground/75 transition-colors hover:bg-foreground/5 hover:text-foreground sm:block">
            Поиск
          </Link>

          {user ? (
            <>
              {user.role !== "guest" && (
                <Link href="/owner" className="hidden rounded-md px-3 py-2 text-sm text-foreground/75 transition-colors hover:bg-foreground/5 hover:text-foreground sm:block">
                  Панель владельца
                </Link>
              )}
              <Link href="/account" className="rounded-md px-3 py-2 text-sm text-foreground/75 transition-colors hover:bg-foreground/5 hover:text-foreground">
                Мои брони
              </Link>
              <ThemeToggle />
              <LogoutButton />
            </>
          ) : (
            <>
              <ThemeToggle />
              <Link href="/login"><Button variant="ghost" size="sm">Войти</Button></Link>
              <Link href="/register"><Button size="sm">Регистрация</Button></Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
