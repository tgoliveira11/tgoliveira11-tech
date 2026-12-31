// Compare immutable Git objects only. Never execute a release's code or read local secrets.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
}

export function summarize(files, upstream, consumer) {
  const rows = new Map();
  for (const path of files) {
    const group = /^(?:src\/(?:modules|app|components|lib)\/[^/]+|[^/]+)\//.exec(path)?.[0] ?? "root";
    const row = rows.get(group) ?? { identical: 0, review: 0, missing: 0, retained: 0 };
    const target = upstream.get(path);
    const local = consumer.get(path);
    if (target === local) row.identical++;
    else if (!target) row.retained++;
    else if (!local) row.missing++;
    else row.review++;
    rows.set(group, row);
  }
  return rows;
}

function tree(ref) {
  const entries = git("ls-tree", "-rz", ref).split("\0").filter(Boolean);
  return new Map(entries.map(entry => {
    const tab = entry.indexOf("\t");
    return [entry.slice(tab + 1), entry.slice(0, tab)];
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [base, sha] = process.argv.slice(2);
  if (![base, sha].every(ref => /^[a-f0-9]{40}$/.test(ref))) throw Error("Expected two commit IDs");
  git("merge-base", "--is-ancestor", base, sha);
  // Cover skipped releases, renames and removals even when the asset only covers the last tag.
  const paths = git("diff", "--no-ext-diff", "--no-renames", "--name-only", "-z", base, sha)
    .split("\0").filter(Boolean);
  const rows = summarize(paths, tree(sha), tree("HEAD"));
  console.log("### PostForge integration review\n");
  console.log("Changed paths since " + base + ". Differences include intentional adaptations. Review before merging.\n");
  console.log("| Surface | Aligned | Different | Upstream only | Removed upstream |");
  console.log("|---|---:|---:|---:|---:|");
  for (const [group, row] of rows) {
    const safe = group.replace(/[^a-zA-Z0-9_./()-]/g, "_").slice(0, 70);
    console.log("| " + safe + " | " + Object.values(row).join(" | ") + " |");
  }
}
