#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { listLanguages, createApp } = require("../lib/create");

async function main() {
  const [id, name] = process.argv.slice(2);
  if (!id || !name) {
    console.log("Use: codexandria <language> <app-name>\n\nLanguages:");
    for (const language of await listLanguages()) console.log(`  ${language.id.padEnd(12)}${language.name}`);
    return;
  }
  const folder = await createApp(id, process.cwd(), name);
  console.log(`Made ${folder}`);
  if (fs.existsSync(path.join(folder, "package.json"))) {
    const install = spawnSync("npm install", { cwd: folder, stdio: "inherit", shell: true });
    if (install.status !== 0) throw new Error(`The files are ready, but npm install failed. Run it again in ${folder}`);
  }
  console.log(`Next: cd ${name}, then follow README.md`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
