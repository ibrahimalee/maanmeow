// Renders public/images/king.webp from the live 3D scene so the still poster
// and the WebGL king line up exactly. Needs `npm run dev` on :3000.
//   node scripts/render-king.cjs [http://localhost:3000]
const { chromium } = require("playwright");
const sharp = require("sharp");

(async () => {

const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1 });
await page.addInitScript(() => sessionStorage.setItem("az-board", "1"));
await page.goto(`${base}/king-render`, { waitUntil: "networkidle" });
await page.waitForSelector('#king-render[data-ready="1"]', { timeout: 60000 });
await page.addStyleTag({ content: "html,body{background:transparent!important} body>*:not(main){display:none!important} main>*:not(#king-render){display:none!important}" });
await page.waitForTimeout(300);
const png = await page.locator("#king-render canvas").screenshot({ omitBackground: true });
await sharp(png).webp({ quality: 86, alphaQuality: 90 }).toFile("public/images/king.webp");
console.log("wrote public/images/king.webp");
await browser.close();
})();
