// Renders the banner and the project cards of the README: bun assets/build.ts
// Needs Chromium once: bunx playwright@1.66.1 install chromium
import { chromium } from "playwright@1.66.1";

const projects = [
  { file: "cmdx", icon: "cmdx.png", name: "cmdX", text: "Cmd + X for files in the macOS Finder" },
  { file: "zapp-next", icon: "zapp-next.png", name: "Zapp Next", text: "German public TV on iOS and Android" },
  { file: "discordmute", icon: "discordmute.png", name: "DiscordMute", text: "Mutes Among Us players in Discord" },
  { file: "iserv-api", icon: "iserv-api.png", name: "IservAPI", text: "TypeScript SDK for IServ servers" },
  { file: "better-restarts", icon: "better-restarts.svg", name: "BetterRestarts", text: "Minecraft restarts with a countdown" },
  { file: "clientsort", icon: "clientsort.svg", name: "ClientSort Paper", text: "Chest sorting for Minecraft servers" },
  { file: "essentialsx-fixes", icon: "essentialsx-fixes.svg", name: "EssentialsX Fixes", text: "Brings back vanilla command features" },
  { file: "better-ban-hammer", icon: "better-ban-hammer.svg", name: "BetterBanHammer", text: "Hit a player with a mace to ban them" },
];

async function iconUrl(icon: string) {
  const file = Bun.file(`${import.meta.dir}/icons/${icon}`);
  return `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
}

async function card(file: string, icon: string, name: string, text: string) {
  return `<div class="image" id="${file}"><div class="box">
    <img src="${await iconUrl(icon)}"><div><b>${name}</b><p>${text}</p></div>
  </div></div>`;
}

const cards = await Promise.all(projects.map((p) => card(p.file, p.icon, p.name, p.text)));

const html = `<style>
  @import url("https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=block");
  body { margin: 0; font-family: "JetBrains Mono"; color: #fafafa; }
  p { margin: 0; color: #a1a1aa; }
  .image { width: 415px; padding: 4px; box-sizing: border-box; }
  .wide { width: 830px; }
  .box { display: flex; align-items: center; gap: 16px; height: 84px; padding: 0 18px; box-sizing: border-box;
    border: 1px solid #27272a; border-radius: 12px; background: #09090b; }
  .box img { width: 52px; height: 52px; object-fit: contain; flex: none; border-radius: 12px; }
  .box b { font-size: 17px; }
  .box p { font-size: 13px; line-height: 18px; margin-top: 3px; }
  .banner { display: block; height: 184px; padding: 40px; background-color: #09090b;
    background-image: linear-gradient(#18181b 1px, transparent 1px), linear-gradient(90deg, #18181b 1px, transparent 1px);
    background-size: 28px 28px; }
  .banner h1 { margin: 0 0 12px; font-size: 54px; line-height: 64px; }
  .banner span { background: linear-gradient(90deg, #67c7ff, #2563eb); background-clip: text; color: transparent; }
  .banner p { font-size: 24px; color: #d4d4d8; }
</style>
<div class="image wide" id="banner"><div class="box banner"><h1>I am <span>Yonn</span>.</h1><p>Developer from Germany</p></div></div>
${cards.join("")}`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
for (const image of await page.locator(".image").all()) {
  const file = await image.getAttribute("id");
  await image.screenshot({ path: `${import.meta.dir}/${file}.png`, omitBackground: true });
}
await browser.close();
