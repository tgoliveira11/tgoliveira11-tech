import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { delimiter, join, relative } from "node:path";

const root = process.cwd();
const pkgDir = join(root, "vendor/secure-auth");
const tsupPackage = join(root, "node_modules/tsup/package.json");
const typescriptPackage = join(root, "node_modules/typescript/package.json");

if (!existsSync(tsupPackage) || !existsSync(typescriptPackage)) {
  console.error(
    "secure-auth build needs tsup and typescript from the root install. Run npm ci first.",
  );
  process.exit(1);
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === "coverage" || name === ".cache") {
      continue;
    }
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path, files);
    } else {
      files.push(path);
    }
  }
  return files;
}

const hash = createHash("sha256");
for (const file of walk(pkgDir).sort()) {
  hash.update(relative(pkgDir, file));
  hash.update("\0");
  hash.update(readFileSync(file));
  hash.update("\0");
}
hash.update(readFileSync(tsupPackage));
hash.update("\0");
hash.update(readFileSync(typescriptPackage));
const qrcodeTypes = join(root, "node_modules/@types/qrcode/package.json");
if (existsSync(qrcodeTypes)) {
  hash.update("\0");
  hash.update(readFileSync(qrcodeTypes));
}
const digest = hash.digest("hex");
const stampPath = join(pkgDir, "dist/.build-stamp");

try {
  if (readFileSync(stampPath, "utf8") === digest) {
    process.exit(0);
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const result = spawnSync("npm", ["run", "build"], {
  cwd: pkgDir,
  stdio: "inherit",
  env: {
    ...process.env,
    PATH: `${join(root, "node_modules/.bin")}${delimiter}${process.env.PATH ?? ""}`,
  },
});

if ((result.status ?? 1) !== 0) {
  process.exit(result.status ?? 1);
}

mkdirSync(join(pkgDir, "dist"), { recursive: true });
writeFileSync(stampPath, digest);
