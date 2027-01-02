/**
 * Publie `docs/` vers le wiki GitHub du dépôt.
 *
 * Prérequis : créer une première page sur
 * https://github.com/aurelienLRY/Easylis/wiki
 * afin d'initialiser le dépôt wiki.
 *
 * Usage :
 *   npm run wiki:publish
 */
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";

const repoRoot = process.cwd();
const docsDir = join(repoRoot, "docs");
const wikiDir = join(repoRoot, ".wiki-publish");
const remote = "https://github.com/aurelienLRY/Easylis.wiki.git";

/**
 * Convertit un fichier docs en nom de page wiki GitHub.
 * @param {string} file
 * @returns {string}
 */
function wikiPageName(file) {
  if (file === "README.md") return "Home.md";
  return `${file.replace(/^\d+-/, "")}`;
}

/**
 * Adapte les liens relatifs Markdown au format wiki GitHub.
 * @param {string} content
 * @returns {string}
 */
function toWikiLinks(content) {
  return content
    .replaceAll("./README.md", "Home")
    .replace(/\.\/(?:\d+-)?([A-Za-z0-9-]+)\.md/g, "$1");
}

if (!existsSync(docsDir)) {
  console.error("Le dossier docs/ est introuvable.");
  process.exit(1);
}

if (existsSync(wikiDir)) {
  rmSync(wikiDir, { recursive: true, force: true });
}

try {
  execSync(`git clone ${remote} "${wikiDir}"`, { stdio: "inherit" });
} catch {
  console.error(
    "Impossible de cloner le wiki. Créez d'abord une page Home sur https://github.com/aurelienLRY/Easylis/wiki"
  );
  process.exit(1);
}

for (const file of readdirSync(docsDir)) {
  if (!file.endsWith(".md")) continue;
  const content = toWikiLinks(readFileSync(join(docsDir, file), "utf8"));
  writeFileSync(join(wikiDir, wikiPageName(file)), content);
}

execSync("git add .", { cwd: wikiDir, stdio: "inherit" });
try {
  execSync(
    'git -c user.name="easylis-docs" -c user.email="docs@easylis.local" commit -m "Sync docs wiki"',
    { cwd: wikiDir, stdio: "inherit" }
  );
  execSync("git push", { cwd: wikiDir, stdio: "inherit" });
  console.log("Wiki GitHub mis à jour.");
} catch {
  console.log("Aucun changement à publier, ou push wiki impossible.");
}
