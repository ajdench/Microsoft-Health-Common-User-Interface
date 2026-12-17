import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const checker = path.join(root, "scripts/check-reference-toolchain.mjs");
const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;

function withToolchain(overrides, callback) {
  const fixture = mkdtempSync(path.join(os.tmpdir(), "dkbws-toolchain-"));
  const bin = path.join(fixture, "bin");
  const log = path.join(fixture, "output/verification/probes.jsonl");
  const versions = { npm: "11.21.3", uv: "uv 0.13.8 (fixture)", python: "3.12.16", ...overrides };
  mkdirSync(bin);
  mkdirSync(path.dirname(log), { recursive: true });
  writeFileSync(log, "");
  writeFileSync(path.join(fixture, ".node-version"), `${process.versions.node}\n`);
  writeFileSync(path.join(fixture, ".python-version"), "3.12.16\n");
  writeFileSync(path.join(fixture, ".gitignore"), readFileSync(path.join(root, ".gitignore")));

  const prelude = (name) => `const args = process.argv.slice(2);\nrequire("node:fs").appendFileSync(${JSON.stringify(log)}, JSON.stringify([${JSON.stringify(name)}, ...args]) + "\\n");\n`;
  function shim(name, body) {
    const script = path.join(bin, `${name}.cjs`);
    writeFileSync(script, prelude(name) + body);
    writeFileSync(path.join(bin, name), `#!/bin/sh\nexec ${quote(process.execPath)} ${quote(script)} "$@"\n`, { mode: 0o755 });
  }
  shim("npm", `
if (args.join(" ") === "--version") console.log(${JSON.stringify(versions.npm)});
else if (args.join(" ") === "run check:toolchain") {
  const result = require("node:child_process").spawnSync(process.execPath, [${JSON.stringify(checker)}], { stdio: "inherit" });
  process.exit(result.status ?? 1);
} else process.exit(99);
`);
  shim("uv", `
if (args.join(" ") === "--version") {
  console.log(${JSON.stringify(versions.uv)});
  process.exit(${versions.uvExit ?? 0});
} else if (args[0] === "run") console.log(${JSON.stringify(versions.python)});
else process.exit(99);
`);
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` };
  try {
    callback({
      fixture,
      env,
      run: (script = checker) => spawnSync(process.execPath, [script], { cwd: fixture, env, encoding: "utf8" }),
      probes: () => readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line)),
    });
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}

test("exact reference versions pass and check the interpreter only after uv identity", () => {
  withToolchain({}, ({ run, probes }) => {
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Reference toolchain passed/);
    assert.deepEqual(probes().map((probe) => probe.slice(0, 2)), [["npm", "--version"], ["uv", "--version"], ["uv", "run"]]);
  });
});

test("older and newer uv resolvers fail qualification before invoking uv run", () => {
  for (const version of ["0.12.10", "0.13.4", "0.13.7", "0.13.9", "1.0.0"]) {
    withToolchain({ uv: `uv ${version}` }, ({ run, probes }) => {
      const result = run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, new RegExp(`uv: expected 0\\.13\\.8, found ${version.replaceAll(".", "\\.")}`));
      assert.deepEqual(probes(), [["npm", "--version"], ["uv", "--version"]]);
    });
  }
});

test("missing or malformed uv version evidence fails closed before running Python", () => {
  for (const output of ["", "uv unknown", "not-uv 0.13.8", "uv 0.13.8rc1"]) {
    withToolchain({ uv: output }, ({ run, probes }) => {
      const result = run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /uv: cannot parse version output/);
      assert(!probes().some((probe) => probe[1] === "run"));
    });
  }
  withToolchain({ uvExit: 1 }, ({ run, probes }) => {
    assert.equal(run().status, 1);
    assert(!probes().some((probe) => probe[1] === "run"));
  });
});

test("npm and Python still require the exact qualified versions", () => {
  withToolchain({ npm: "11.19.1" }, ({ run, probes }) => {
    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /npm: expected 11\.21\.3, found 11\.19\.1/);
    assert.deepEqual(probes(), [["npm", "--version"]]);
  });
  withToolchain({ python: "3.12.14" }, ({ run }) => {
    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /python: expected 3\.12\.16, found 3\.12\.14/);
  });
});
