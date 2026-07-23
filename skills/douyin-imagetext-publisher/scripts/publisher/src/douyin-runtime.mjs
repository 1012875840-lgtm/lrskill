import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright-core";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function browserExecutable() {
  const executable = process.env.DOUYIN_BROWSER_EXECUTABLE;
  if (!executable || !fs.existsSync(executable)) {
    throw new Error("DOUYIN_BROWSER_EXECUTABLE must point to an installed Chrome or Edge executable.");
  }
  return executable;
}

function processIsAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error?.code === "EPERM";
  }
}

function readOwner(lockPath) {
  try {
    return JSON.parse(fs.readFileSync(lockPath, "utf8"));
  } catch {
    return null;
  }
}

function lockAgeMs(lockPath) {
  try {
    return Math.max(0, Date.now() - fs.statSync(lockPath).mtimeMs);
  } catch {
    return 0;
  }
}

function acquireLock(profile) {
  const lockPath = `${path.resolve(profile)}.hermes-douyin-browser.lock`;
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const owner = { pid: process.pid, token: crypto.randomUUID(), createdAt: new Date().toISOString() };
    try {
      fs.writeFileSync(lockPath, `${JSON.stringify(owner)}\n`, { encoding: "utf8", flag: "wx" });
      let released = false;
      return {
        release() {
          if (released) return;
          released = true;
          const current = readOwner(lockPath);
          if (current?.token === owner.token) fs.rmSync(lockPath, { force: true });
        }
      };
    } catch (error) {
      if (error?.code !== "EEXIST") throw error;
      const existing = readOwner(lockPath);
      if (!existing && lockAgeMs(lockPath) < 10000) {
        throw new Error("DOUYIN_BROWSER_BUSY: The browser-profile lock is still being initialized.");
      }
      if (existing && processIsAlive(Number(existing.pid))) {
        throw new Error(`DOUYIN_BROWSER_BUSY: Another task owns the browser profile (PID ${existing?.pid ?? "unknown"}).`);
      }
      fs.rmSync(lockPath, { force: true });
    }
  }
  throw new Error("DOUYIN_BROWSER_BUSY: Could not acquire the browser-profile lock.");
}

export async function launchDouyinBrowser({ profile, headless = false }) {
  const resolvedProfile = path.resolve(profile);
  const reservation = acquireLock(resolvedProfile);
  let context;
  try {
    context = await chromium.launchPersistentContext(resolvedProfile, {
      executablePath: browserExecutable(),
      headless,
      viewport: null
    });
    const page = context.pages()[0] ?? (await context.newPage());
    await page.bringToFront().catch(() => {});
    let closed = false;
    const close = async () => {
      if (closed) return;
      closed = true;
      await context.close().catch(() => {});
      reservation.release();
    };
    context.once("close", () => reservation.release());
    return { context, page, close };
  } catch (error) {
    await context?.close().catch(() => {});
    reservation.release();
    throw error;
  }
}

export async function navigateToCreator(page, url, timeout) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout });
  await page.bringToFront().catch(() => {});
}
