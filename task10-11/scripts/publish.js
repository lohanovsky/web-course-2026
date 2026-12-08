import { copyFileSync, cpSync, rmSync } from "node:fs";

const projectDirectory = new URL("../", import.meta.url);
const distributionDirectory = new URL("../dist/", import.meta.url);

copyFileSync(
  new URL("index.html", distributionDirectory),
  new URL("index.html", projectDirectory)
);
rmSync(new URL("assets/", projectDirectory), { recursive: true, force: true });
cpSync(
  new URL("assets/", distributionDirectory),
  new URL("assets/", projectDirectory),
  { recursive: true }
);
rmSync(distributionDirectory, { recursive: true, force: true });
