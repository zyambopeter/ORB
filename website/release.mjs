// Keep the independently built Windows release intact across web exports.
import { createHash } from "node:crypto";
import { readFileSync, cpSync, rmSync, renameSync } from "node:fs";
import { execFileSync } from "node:child_process";
const name = "ORB-0.1.0-x64-Setup.exe";
const digest = "ORB-0.1.0.sha256";
const actual = createHash("sha256").update(readFileSync("deploy/" + name)).digest("hex");
if (readFileSync(digest, "utf8").trim() !== actual + "  " + name)
  throw new Error("Installer checksum mismatch");
if (process.env.SITE_PATH) throw new Error("Release requires the root URL");
execFileSync("npm", ["run", "build"], {
  stdio: "inherit", env: { ...process.env, ORB_RELEASE: "1" }
});
cpSync("deploy/" + name, "out/" + name);
cpSync(digest, "out/" + digest);
rmSync("deploy", {recursive: true});
renameSync("out", "deploy");
