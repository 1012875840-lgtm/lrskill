#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { launchDouyinBrowser, navigateToCreator, sleep } from "./douyin-runtime.mjs";

const UPLOAD_URL = "https://creator.douyin.com/creator-micro/content/upload?default-tab=3";
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function positiveInteger(raw, flag) {
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${flag} requires a positive integer.`);
  return value;
}

function takeValue(argv, index, flag) {
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${flag} requires a value.`);
  return value;
}

function parseArgs(argv) {
  const args = {
    input: "",
    profile: "",
    marker: "",
    timeout: 60000,
    mode: "preview",
    reviewSeconds: 300,
    headless: false,
    validateOnly: false,
    confirmation: ""
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--profile") args.profile = path.resolve(takeValue(argv, i++, arg));
    else if (arg === "--marker") args.marker = path.resolve(takeValue(argv, i++, arg));
    else if (arg === "--timeout") args.timeout = positiveInteger(takeValue(argv, i++, arg), arg);
    else if (arg === "--preview" || arg === "--dry-run") args.mode = "preview";
    else if (arg === "--publish") args.mode = "publish";
    else if (arg === "--confirm-publish") args.confirmation = takeValue(argv, i++, arg);
    else if (arg === "--review-seconds") args.reviewSeconds = positiveInteger(takeValue(argv, i++, arg), arg);
    else if (arg === "--headless") args.headless = true;
    else if (arg === "--validate-only") args.validateOnly = true;
    else if (arg === "--help" || arg === "-h") args.help = true;
    else if (!arg.startsWith("-") && !args.input) args.input = path.resolve(arg);
    else throw new Error(`Unknown argument: ${arg}`);
  }

  if (args.help) return args;
  if (!args.input) throw new Error("An input JSON file is required.");
  if (!args.validateOnly && !args.profile) throw new Error("--profile is required for browser actions.");
  if (args.reviewSeconds < 10 || args.reviewSeconds > 3600) {
    throw new Error("--review-seconds must be between 10 and 3600.");
  }
  if (args.mode === "publish" && args.confirmation !== "PUBLISH") {
    throw new Error("PUBLISH_BLOCKED: --publish requires --confirm-publish PUBLISH.");
  }
  return args;
}

function readInput(inputPath) {
  if (!fs.existsSync(inputPath) || !fs.statSync(inputPath).isFile()) {
    throw new Error(`Input JSON file does not exist: ${inputPath}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  } catch (error) {
    throw new Error(`Input JSON is invalid: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Input JSON must contain one object.");
  }

  const title = String(parsed.title ?? "").trim();
  const description = String(parsed.description ?? "").trim();
  const music = String(parsed.music ?? "").trim();
  const rawImages = Array.isArray(parsed.imagePaths) ? parsed.imagePaths : [];
  const images = rawImages.map((value) => String(value ?? "").trim()).filter(Boolean);
  const errors = [];

  if (images.length < 1 || images.length > 35) errors.push("imagePaths must contain 1 to 35 images.");
  if (Array.from(title).length > 20) errors.push("title must not exceed 20 Unicode code points.");
  if (Array.from(description).length > 800) errors.push("description must not exceed 800 Unicode code points.");

  const base = path.dirname(inputPath);
  const absoluteImages = images.map((image) => (path.isAbsolute(image) ? image : path.resolve(base, image)));
  for (const image of absoluteImages) {
    if (!IMAGE_EXTENSIONS.has(path.extname(image).toLowerCase())) errors.push(`Unsupported image extension: ${image}`);
    else if (!fs.existsSync(image) || !fs.statSync(image).isFile()) errors.push(`Image file does not exist: ${image}`);
  }
  if (errors.length) throw new Error(`VALIDATION_FAILED:\n- ${errors.join("\n- ")}`);
  return { title, description, music, images: absoluteImages };
}

async function dismissNotices(page) {
  for (let i = 0; i < 3; i += 1) {
    const button = page.getByText("我知道了", { exact: true }).first();
    if (!(await button.isVisible().catch(() => false))) return;
    await button.click().catch(() => {});
    await sleep(400);
  }
}

async function requireUploadPage(page, timeout) {
  await page.getByText("上传图文").first().waitFor({ state: "visible", timeout: Math.min(timeout, 30000) });
  await dismissNotices(page);
}

async function uploadImages(page, images) {
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.isVisible().catch(() => false)) {
    await fileInput.setInputFiles(images);
  } else {
    const uploadButton = page.getByText("上传图文").first();
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser", { timeout: 10000 }),
      uploadButton.click()
    ]);
    await chooser.setFiles(images);
  }
  await sleep(8000);
  await dismissNotices(page);
}

async function fillCopy(page, input, timeout) {
  const titleInput = page.getByPlaceholder("添加作品标题").first();
  await titleInput.waitFor({ state: "visible", timeout });
  if (input.title) await titleInput.fill(input.title);
  if (input.description) {
    await titleInput.press("Tab");
    await sleep(300);
    await page.keyboard.type(input.description);
  }
}

async function chooseMusic(page, music) {
  if (!music) return;
  await page.getByText("选择音乐").last().click();
  await sleep(1500);
  const search = page.locator('input[placeholder*="搜索"], input[placeholder*="音乐"]').first();
  await search.waitFor({ state: "visible", timeout: 10000 });
  await search.fill(music);
  await search.press("Enter");
  await sleep(2500);
  const exactTrack = page.getByText(music, { exact: true }).first();
  await exactTrack.waitFor({ state: "visible", timeout: 10000 });
  await exactTrack.hover();
  const useButtons = await page.getByText("使用", { exact: true }).all();
  for (const use of useButtons) {
    if (await use.isVisible().catch(() => false)) {
      await use.click();
      return;
    }
  }
  throw new Error(`MUSIC_NOT_SELECTABLE: No visible use button was found for ${music}.`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log("Usage: node publish-douyin-imagetext.mjs [--validate-only | --preview | --publish --confirm-publish PUBLISH] input.json");
    return;
  }

  const input = readInput(args.input);
  if (args.validateOnly) {
    console.log(`VALIDATION_OK: ${input.images.length} image(s), title ${Array.from(input.title).length}, description ${Array.from(input.description).length}.`);
    return;
  }

  const session = await launchDouyinBrowser({ profile: args.profile, headless: args.headless });
  try {
    await navigateToCreator(session.page, UPLOAD_URL, args.timeout);
    try {
      await requireUploadPage(session.page, args.timeout);
    } catch {
      if (args.marker) fs.rmSync(args.marker, { force: true });
      throw new Error(`LOGIN_REQUIRED: Image-text upload page is unavailable. Current URL: ${session.page.url()}`);
    }
    if (args.marker) {
      fs.mkdirSync(path.dirname(args.marker), { recursive: true });
      fs.writeFileSync(args.marker, `${JSON.stringify({ confirmedAt: new Date().toISOString() })}\n`, "utf8");
    }
    await uploadImages(session.page, input.images);
    await fillCopy(session.page, input, args.timeout);
    await chooseMusic(session.page, input.music);

    if (args.mode === "preview") {
      console.log(`PREVIEW_READY: No publish click was made. Browser stays open for ${args.reviewSeconds} seconds.`);
      await sleep(args.reviewSeconds * 1000);
      return;
    }

    const publish = session.page.getByRole("button", { name: "发布", exact: true }).first();
    await publish.waitFor({ state: "visible", timeout: 10000 });
    await publish.click();
    const confirmed = await session.page
      .getByText(/发布成功|作品发布成功/)
      .first()
      .waitFor({ state: "visible", timeout: 15000 })
      .then(() => true)
      .catch(() => false);
    console.log(confirmed
      ? "PUBLISH_CONFIRMED: The page reported a successful publish."
      : "PUBLISH_SUBMITTED: Publish was clicked, but no explicit success signal was detected. Check the page manually.");
  } finally {
    await session.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
