"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTransaction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    type: formData.get("type") as string,
    category_id: formData.get("category_id") as string,
    amount: parseFloat(formData.get("amount") as string),
    date: formData.get("date") as string,
    note: (formData.get("note") as string) || null,
  });

  if (error) throw error;
  revalidatePath("/dashboard");
  revalidatePath("/history");
  revalidatePath("/summary");
}

export async function deleteTransaction(transactionId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId)
    .eq("user_id", user.id);

  if (error) throw error;
  revalidatePath("/dashboard");
  revalidatePath("/history");
  revalidatePath("/summary");
}
