// Membaca .env di akar project lalu menulis env.js (dibaca browser lewat config.js).
// Jalankan: npm run env   (ulangi setiap kali nilai di .env diubah)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const DEFAULTS = {
  API_BASE_URL: "http://127.0.0.1:8000/api",
  STORAGE_BASE_URL: "http://127.0.0.1:8000/storage",
};

function parseEnv(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

const envPath = resolve(root, ".env");
const values = { ...DEFAULTS };
if (existsSync(envPath)) {
  const parsed = parseEnv(readFileSync(envPath, "utf8"));
  for (const key of Object.keys(DEFAULTS)) {
    if (parsed[key]) values[key] = parsed[key];
  }
} else {
  console.warn("Peringatan: .env tidak ditemukan, memakai nilai bawaan .env.example.");
}

for (const key of Object.keys(values)) {
  values[key] = values[key].replace(/\/+$/, "");
}

const body = `// Dibuat otomatis oleh \`npm run env\` dari berkas .env. Jangan disunting manual.
// Nilai bawaan mengikuti .env.example sehingga situs tetap jalan tanpa .env.
window.FLIPPLAY_ENV = ${JSON.stringify(values, null, 2)};
`;

const target = resolve(root, "env.js");
writeFileSync(target, body, "utf8");
console.log(`env.js ditulis dari ${existsSync(envPath) ? ".env" : "nilai bawaan"}:`);
console.log(JSON.stringify(values, null, 2));
