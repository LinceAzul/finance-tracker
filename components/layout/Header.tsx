import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";

async function logout() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export function Header() {
  return (
    <header className="h-14 border-b border-border flex items-center justify-end px-4 md:px-6 gap-2 shrink-0">
      <ThemeToggle />
      <form action={logout}>
        <Button variant="ghost" size="sm" type="submit">
          Salir
        </Button>
      </form>
    </header>
  );
}
