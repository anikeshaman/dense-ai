import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = (process.env.SEED_ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD || "";
const fullName = (process.env.SEED_ADMIN_NAME || "Dense AI Admin").trim();

if (!url || !serviceKey) {
  console.error("Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.");
  process.exit(1);
}

if (!email || password.length < 8) {
  console.error(
    "Error: Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (min 8 chars) before running."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const passwordHash = await bcrypt.hash(password, 12);

  const { data: existing } = await supabase
    .from("users")
    .select("id, email, role")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("users")
      .update({
        role: "ADMIN",
        full_name: fullName,
        password_hash: passwordHash,
        is_suspended: false,
      })
      .eq("id", existing.id);

    if (error) throw error;
    console.log(`Updated existing user ${email} to ADMIN (id=${existing.id}).`);
    return;
  }

  const { data: inserted, error } = await supabase
    .from("users")
    .insert({
      email,
      password_hash: passwordHash,
      role: "ADMIN",
      full_name: fullName,
    })
    .select("id")
    .single();

  if (error) throw error;
  console.log(`Created ADMIN user ${email} (id=${inserted.id}).`);
}

main().catch((err) => {
  console.error("Failed to seed admin:", err);
  process.exit(1);
});
