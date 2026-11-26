import "dotenv/config";
import { readFileSync } from "fs";
import { join } from "path";
import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { max: 1 });

async function main() {
  const file = join(process.cwd(), "drizzle", "0000_init.sql");
  const ddl = readFileSync(file, "utf8");
  console.log("Применяю drizzle/0000_init.sql ...");
  await sql.unsafe(ddl);
  console.log("Миграция применена.");
  await sql.end();
  process.exit(0);
}

main().catch(async (e) => {
  console.error("Ошибка миграции:", e.message);
  process.exit(1);
});
