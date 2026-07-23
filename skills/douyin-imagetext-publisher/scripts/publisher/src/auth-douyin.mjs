#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { launchDouyinBrowser, navigateToCreator, sleep } from "./douyin-runtime.mjs";

const UPLOAD_URL = "https://creator.douyin.com/creator-micro/content/upload?default-tab=3";

function positiveInteger(raw, flag) {
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${flag} requires a positive integer.`);
  }
  return value;
}

function takeValue(argv, index, flag) {
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${flag} requires a value.`);
  return value;
}

function parseArgs(argv) {
  const args = { profile: "", marker: "", timeout: 60000, waitSeconds: 300 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--profile") args.profile = path.resolve(takeValue(argv, i++, arg));
    else if (arg === "--marker") args.marker = path.resolve(takeValue(argv, i++, arg));
    else if (arg === "--timeout") args.timeout = positiveInteger(takeValue(argv, i++, arg), arg);
    else if (arg === "--wait-seconds") args.waitSeconds = positiveInteger(takeValue(argv, i++, arg), arg);
    else if (arg === "--help" || arg === "-h") args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!args.help && !args.profile) throw new Error("--profile is required.");
  if (args.waitSeconds < 30 || args.waitSeconds > 1800) {
    throw new Error("--wait-seconds must be between 30 and 1800.");
  }
  return args;
}

async function isReady(page) {
  return page.getByText("上传图文").first().isVisible().catch(() => false);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log("Usage: node auth-douyin.mjs --profile <path> [--wait-seconds 300]");
    return;
  }

  const session = await launchDouyinBrowser({ profile: args.profile, headless: false });
  try {
    await navigateToCreator(session.page, UPLOAD_URL, args.timeout);
    console.log(`LOGIN_REQUIRED: Scan the QR code in the browser. Waiting up to ${args.waitSeconds} seconds.`);
    const deadline = Date.now() + args.waitSeconds * 1000;
    while (Date.now() < deadline) {
      if (await isReady(session.page)) {
        if (args.marker) {
          fs.mkdirSync(path.dirname(args.marker), { recursive: true });
          fs.writeFileSync(args.marker, `${JSON.stringify({ confirmedAt: new Date().toISOString() })}\n`, "utf8");
        }
        console.log("LOGIN_CONFIRMED: The image-text upload page is available.");
        return;
      }
      await sleep(2000);
    }
    throw new Error("LOGIN_TIMEOUT: Login was not confirmed before the timeout.");
  } finally {
    await session.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
