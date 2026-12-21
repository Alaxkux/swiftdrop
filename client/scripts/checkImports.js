// File: client/scripts/checkImports.js
// Run with:  npm run check:imports
// Reads every file in src/ and checks that each relative import points to a file that
// (1) exists and (2) has EXACTLY the same letter case. Windows ignores case, but Linux servers don't.

import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve("src");

// Collects every .js and .jsx file under a folder
function listSourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(fullPath);
    return /\.(js|jsx)$/.test(entry.name) ? [fullPath] : [];
  });
}

// Walks down the path one piece at a time and compares each piece with the REAL names on disk
function checkExactPath(target) {
  let current = SRC;

  for (const part of path.relative(SRC, target).split(path.sep)) {
    const names = fs.readdirSync(current);

    if (names.includes(part)) {
      current = path.join(current, part);
      continue;
    }

    // Not found exactly. Is there a file whose name only differs in capital letters?
    const wrongCase = names.find((name) => name.toLowerCase() === part.toLowerCase());
    return wrongCase ? `wrong letter case (the real name is "${wrongCase}")` : "MISSING";
  }

  return null; // all good
}

// Matches:  from "./something"   and   import "./something.css"
const IMPORT_PATTERN = /from\s+["'](\.{1,2}\/[^"']+)["']|import\s+["'](\.{1,2}\/[^"']+)["']/g;

const problems = [];

for (const file of listSourceFiles(SRC)) {
  const code = fs.readFileSync(file, "utf8");

  for (const match of code.matchAll(IMPORT_PATTERN)) {
    const specifier = match[1] ?? match[2];
    const target = path.resolve(path.dirname(file), specifier);

    // Only check files inside src/ (assets from elsewhere are outside our job here)
    if (path.relative(SRC, target).startsWith("..")) continue;

    const problem = checkExactPath(target);
    if (problem) {
      problems.push(`${path.relative(SRC, file)}  imports "${specifier}"  ->  ${problem}`);
    }
  }
}

if (problems.length === 0) {
  console.log("All imports are fine. ✅");
} else {
  console.log(`Found ${problems.length} problem(s):\n`);
  problems.forEach((line) => console.log(" - " + line));
  process.exitCode = 1; // tells the terminal that the check failed
}