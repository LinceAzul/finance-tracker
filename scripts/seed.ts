import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "❌ Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const DEFAULT_CATEGORIES = [
  { label: "Alquiler", icon: "🏠", color: "#6366f1" },
  { label: "Comida", icon: "🍽️", color: "#f59e0b" },
  { label: "Transporte", icon: "🚗", color: "#3b82f6" },
  { label: "Suscripciones", icon: "📱", color: "#8b5cf6" },
  { label: "Gimnasio", icon: "💪", color: "#22c55e" },
  { label: "Ocio", icon: "🎮", color: "#ec4899" },
  { label: "Otros", icon: "📦", color: "#94a3b8" },
];

async function seed() {
  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    console.error("Usage: pnpm seed <email> <password>");
    process.exit(1);
  }

  console.log("🔐 Signing in...");
  const {
    data: { user },
    error: signInError,
  } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError || !user) {
    console.error("❌ Sign in failed:", signInError?.message);
    process.exit(1);
  }
  console.log("✓ Signed in as", user.email);

  // Clear existing data
  await supabase.from("transactions").delete().eq("user_id", user.id);
  await supabase.from("categories").delete().eq("user_id", user.id);

  // Create categories
  const { data: categories, error: catError } = await supabase
    .from("categories")
    .insert(DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: user.id })))
    .select();

  if (catError || !categories) {
    console.error("❌ Categories error:", catError);
    process.exit(1);
  }
  console.log(`✓ Created ${categories.length} categories`);

  const catMap = Object.fromEntries(categories.map((c) => [c.label, c.id]));

  // Seed 3 months of transactions
  const transactions = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const monthStr = d.toISOString().split("T")[0];

    transactions.push(
      { user_id: user.id, type: "income",  category_id: catMap["Otros"],         amount: 1975, date: monthStr, note: "Salario" },
      { user_id: user.id, type: "expense", category_id: catMap["Alquiler"],       amount: 600,  date: monthStr, note: null },
      { user_id: user.id, type: "expense", category_id: catMap["Comida"],         amount: 275,  date: monthStr, note: null },
      { user_id: user.id, type: "expense", category_id: catMap["Transporte"],     amount: 125,  date: monthStr, note: "Gasolina" },
      { user_id: user.id, type: "expense", category_id: catMap["Gimnasio"],       amount: 60,   date: monthStr, note: null },
      { user_id: user.id, type: "expense", category_id: catMap["Suscripciones"],  amount: 42,   date: monthStr, note: null }
    );
  }

  const { error: txError } = await supabase
    .from("transactions")
    .insert(transactions);

  if (txError) {
    console.error("❌ Transactions error:", txError);
    process.exit(1);
  }
  console.log(`✓ Created ${transactions.length} transactions (3 months)`);
  console.log(
    "\n🌱 Seed complete! Balance libre: 873€/mes · Tasa de ahorro: 44%"
  );
}

seed();
