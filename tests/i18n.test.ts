import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAGE } from "../src/pagina.ts";

function dictKeys(lang: string): string[] {
  const start = PAGE.indexOf(`"${lang}": {`);
  assert.ok(start >= 0, `missing ${lang} dict`);
  const rest = PAGE.slice(start);
  const end = lang === "es" ? rest.indexOf("}};") : rest.indexOf('}, "');
  const seg = rest.slice(0, end < 0 ? rest.length : end);
  const keys = new Set<string>();
  for (const m of seg.matchAll(/"([a-z_]+)":/g)) keys.add(m[1]);
  keys.delete(lang);
  return [...keys].sort();
}

test("trilingual dictionaries have equivalent keys", () => {
  const en = dictKeys("en"), pt = dictKeys("pt"), es = dictKeys("es");
  assert.ok(en.length >= 24, `only ${en.length} keys`);
  assert.deepEqual(pt, en);
  assert.deepEqual(es, en);
});

test("page has selector, localStorage and EN default", () => {
  for (const needle of ['data-lang="en"', 'data-lang="pt"', 'data-lang="es"',
    "localStorage", "ara2061-lang", '||"en"']) {
    assert.ok(PAGE.includes(needle), `missing ${needle}`);
  }
});

test("three READMEs exist and link each other", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const txt = readFileSync(f, "utf-8");
    assert.ok(txt.includes("README.pt-BR.md"), f);
    assert.ok(txt.includes("README.es.md"), f);
    assert.ok(txt.includes("assets/demo.gif"), f);
  }
});
