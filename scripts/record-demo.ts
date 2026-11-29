import { chromium, Page } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const PRIMARY_URL = "https://urbanair-qualityassistant.vercel.app/";
const FALLBACK_URL = "http://localhost:3000/";
const VIDEO_DIR = path.resolve(process.cwd(), "demo-video");

async function resolveTargetUrl(): Promise<string> {
  if (process.env.DEMO_URL) {
    return process.env.DEMO_URL;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(PRIMARY_URL, { method: "HEAD", signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      return PRIMARY_URL;
    }
  } catch {
    // Fall back to localhost if deployed URL is unreachable
  }
  return FALLBACK_URL;
}

function findFfmpeg(): string | null {
  const winGetPath = path.join(
    process.env.LOCALAPPDATA || "",
    "Microsoft",
    "WinGet",
    "Packages",
    "Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe",
    "ffmpeg-8.1-full_build",
    "bin",
    "ffmpeg.exe"
  );
  if (fs.existsSync(winGetPath)) {
    return winGetPath;
  }
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return "ffmpeg";
  } catch {
    return null;
  }
}

async function smoothScrollTo(page: Page, y: number, durationMs = 900) {
  await page.evaluate(
    async ({ targetY, duration }) => {
      const startY = window.scrollY;
      const diff = targetY - startY;
      const startTime = performance.now();
      await new Promise<void>((resolve) => {
        function step(now: number) {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / duration);
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo(0, startY + diff * ease);
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      });
    },
    { targetY: y, duration: durationMs }
  );
}

async function moveAndClick(page: Page, selector: string) {
  const locator = page.locator(selector).first();
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 14,
    });
    await page.waitForTimeout(180);
  }
  await locator.click();
}

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  for (const file of fs.readdirSync(VIDEO_DIR)) {
    if (file.endsWith(".webm") || file === "submission.mp4") {
      fs.unlinkSync(path.join(VIDEO_DIR, file));
    }
  }
  const targetUrl = await resolveTargetUrl();
  console.log(`Recording walkthrough from: ${targetUrl}`);

  const startedAt = Date.now();
  const browser = await chromium.launch({ headless: true });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    colorScheme: "dark",
    recordVideo: {
      dir: VIDEO_DIR,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();

  // Visible custom cursor & click highlight ring for judges
  await page.addInitScript(() => {
    window.addEventListener("DOMContentLoaded", () => {
      const cursor = document.createElement("div");
      cursor.id = "demo-cursor-ring";
      Object.assign(cursor.style, {
        position: "fixed",
        width: "22px",
        height: "22px",
        borderRadius: "9999px",
        border: "2px solid #DCE7DF",
        backgroundColor: "rgba(148, 174, 159, 0.28)",
        boxShadow: "0 0 14px rgba(148, 174, 159, 0.75)",
        pointerEvents: "none",
        zIndex: "2147483647",
        transform: "translate(-50%, -50%)",
        transition: "width 120ms ease, height 120ms ease, background-color 120ms ease",
        left: "-100px",
        top: "-100px",
      });
      document.body.appendChild(cursor);

      window.addEventListener("mousemove", (e) => {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
      });

      window.addEventListener("mousedown", (e) => {
        cursor.style.width = "16px";
        cursor.style.height = "16px";
        cursor.style.backgroundColor = "rgba(220, 231, 223, 0.65)";

        const pulse = document.createElement("div");
        Object.assign(pulse.style, {
          position: "fixed",
          left: `${e.clientX}px`,
          top: `${e.clientY}px`,
          width: "20px",
          height: "20px",
          borderRadius: "9999px",
          border: "2px solid #DCE7DF",
          pointerEvents: "none",
          zIndex: "2147483646",
          transform: "translate(-50%, -50%) scale(1)",
          opacity: "0.9",
          transition: "transform 420ms ease-out, opacity 420ms ease-out",
        });
        document.body.appendChild(pulse);
        requestAnimationFrame(() => {
          pulse.style.transform = "translate(-50%, -50%) scale(2.4)";
          pulse.style.opacity = "0";
        });
        setTimeout(() => pulse.remove(), 450);
      });

      window.addEventListener("mouseup", () => {
        cursor.style.width = "22px";
        cursor.style.height = "22px";
        cursor.style.backgroundColor = "rgba(148, 174, 159, 0.28)";
      });
    });
  });

  try {
    // =========================================================================
    // STEP 1 — Onboarding & Live Search (0:00–0:45)
    // =========================================================================
    console.log("Step 1: Onboarding & Live Search...");
    await page.goto(targetUrl, { waitUntil: "networkidle" });
    await page.waitForSelector('text="US AQI"', { timeout: 20000 });
    await page.waitForTimeout(3000);

    const searchSelector = 'input[aria-label="Search city location"]';
    await moveAndClick(page, searchSelector);
    await page.locator(searchSelector).pressSequentially("Jaipur", { delay: 120 });
    await page.waitForSelector('#city-suggestions-listbox button[role="option"]', {
      timeout: 10000,
    });
    await page.waitForTimeout(2000);

    await moveAndClick(page, '#city-suggestions-listbox button[role="option"]');
    await page.waitForSelector('text=/Jaipur/i', { timeout: 15000 });
    await page.waitForTimeout(2000);

    await smoothScrollTo(page, 420, 1000);
    await page.waitForTimeout(2200);
    await smoothScrollTo(page, 0, 800);
    await page.waitForTimeout(1000);

    // =========================================================================
    // STEP 2 — Edge Case & Live News Testing (0:45–1:30)
    // =========================================================================
    console.log("Step 2: Edge Case & Live News Testing...");
    await moveAndClick(page, searchSelector);
    await page.locator(searchSelector).fill("");
    await page.locator(searchSelector).pressSequentially("zzzz999", { delay: 120 });
    await page.waitForTimeout(2500);

    const clearBtn = page.locator('button[aria-label="Clear search"]');
    if (await clearBtn.isVisible()) {
      await moveAndClick(page, 'button[aria-label="Clear search"]');
    } else {
      await page.locator(searchSelector).fill("");
    }
    await page.locator(searchSelector).pressSequentially("New Delhi", { delay: 120 });
    await page.waitForSelector('#city-suggestions-listbox button[role="option"]', {
      timeout: 10000,
    });
    await page.waitForTimeout(1200);
    await moveAndClick(page, '#city-suggestions-listbox button[role="option"]');
    await page.waitForTimeout(2200);

    await moveAndClick(page, 'button[role="tab"]:has-text("Global Air News")');
    await page.waitForSelector('#local-news-heading', { timeout: 15000 });
    await page.waitForTimeout(2500);
    await smoothScrollTo(page, 520, 1000);
    await page.waitForTimeout(2500);
    await smoothScrollTo(page, 0, 800);

    // =========================================================================
    // STEP 3 — GenAI Dynamic Proof (1:30–2:45)
    // =========================================================================
    console.log("Step 3: Personalized Action Plan & Dynamic Proof...");
    await moveAndClick(page, 'button[role="tab"]:has-text("Personalized Action Plan")');
    await page.waitForSelector('text=/Personalization & Household Profile/i', { timeout: 10000 });
    await page.waitForTimeout(1000);

    await moveAndClick(page, 'button:has-text("Standard")');
    await moveAndClick(page, 'button:has-text("Walk / Cycle")');
    await moveAndClick(page, 'button:has-text("Electric / Heat Pump")');
    await moveAndClick(page, 'button:has-text("Electric / Induction")');
    await moveAndClick(page, 'button:has-text("None")');
    await page.waitForTimeout(3000);

    await smoothScrollTo(page, 520, 900);
    await page.waitForTimeout(2500);
    await smoothScrollTo(page, 0, 800);

    await moveAndClick(page, 'button:has-text("Asthma / Respiratory")');
    await moveAndClick(page, 'button:has-text("Car (AC)")');
    await moveAndClick(page, 'button:has-text("Active HEPA (Room)")');
    await page.waitForTimeout(4000);

    await smoothScrollTo(page, 560, 1000);
    await page.waitForTimeout(2500);
    await smoothScrollTo(page, 0, 800);

    // =========================================================================
    // STEP 4 — Community Impact & Wrap-Up (2:45–3:20)
    // =========================================================================
    console.log("Step 4: Community Impact & Impact Math Modal...");
    await moveAndClick(page, 'button[role="tab"]:has-text("Community & Impact Math")');
    await page.waitForSelector('text=/Community-Scale Impact/i', { timeout: 10000 });
    await page.waitForTimeout(1800);

    await smoothScrollTo(page, 460, 900);
    await page.waitForTimeout(1000);

    const mathBtn = page.locator('button:has-text("Inspect Math Proof")').first();
    if (await mathBtn.isVisible()) {
      await moveAndClick(page, 'button:has-text("Inspect Math Proof")');
      await page.waitForSelector('#math-modal-title', { timeout: 8000 });
      await page.waitForTimeout(3000);
      await moveAndClick(page, 'button:has-text("Got it")');
      await page.waitForTimeout(800);
    }

    await smoothScrollTo(page, 0, 800);
    await page.waitForTimeout(2000);

    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    console.log(`Walkthrough sequence completed in ${elapsedSec}s.`);
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();

    if (video) {
      const rawVideoPath = await video.path();
      console.log(`Saved raw recording: ${rawVideoPath}`);

      const ffmpegBin = findFfmpeg();
      if (ffmpegBin) {
        const mp4Path = path.join(VIDEO_DIR, "submission.mp4");
        console.log(`Converting to MP4 via ffmpeg: ${mp4Path}`);
        execFileSync(
          ffmpegBin,
          [
            "-i",
            rawVideoPath,
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "20",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-y",
            mp4Path,
          ],
          { stdio: "inherit" }
        );
        console.log(`Successfully created: ${mp4Path}`);
      } else {
        console.log("ffmpeg not found on PATH; keeping .webm recording.");
      }
    }
  }
}

main().catch((err) => {
  console.error("Demo recording failed:", err);
  process.exit(1);
});
