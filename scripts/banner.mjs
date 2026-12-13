import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { bannerSchema } from "../src/config/banner.ts";

const message = process.argv.slice(2).join(" ").trim();
const banner = bannerSchema
  .nullable()
  .safeParse(message === "off" ? null : { id: randomUUID(), message });
if (!banner.success) {
  console.error('Use vp run banner "Message up to 180 characters" or vp run banner off');
  process.exit(1);
}

const patch = JSON.stringify([{ operation: "upsert", key: "banner", value: banner.data }]);
execFileSync("vercel", ["global-config", "update", "taboo-content", "--patch", patch], {
  stdio: "inherit",
});
