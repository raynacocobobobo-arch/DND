import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test, vi } from "vitest";

import { registerServiceWorker } from "../src/pwa/registerServiceWorker";

const clientRoot = resolve(import.meta.dirname, "..");

describe("PWA package", () => {
  test("declares standalone root metadata and both required icons", () => {
    const manifest = JSON.parse(readFileSync(resolve(clientRoot, "public/manifest.webmanifest"), "utf8"));
    expect(manifest).toMatchObject({
      name: "Hermes To Do",
      short_name: "Hermes To Do",
      start_url: "./?app=standalone",
      scope: "./",
      display: "standalone",
      background_color: "#F7F1E7",
      theme_color: "#F7F1E7"
    });
    expect(manifest.icons).toEqual(expect.arrayContaining([
      expect.objectContaining({ src: expect.stringMatching(/^\.\/icons\/icon-192\.png(?:\?.*)?$/), sizes: "192x192", type: "image/png" }),
      expect.objectContaining({ src: expect.stringMatching(/^\.\/icons\/icon-512\.webp(?:\?.*)?$/), sizes: "512x512", type: "image/webp" })
    ]));
    const html = readFileSync(resolve(clientRoot, "index.html"), "utf8");
    expect(html).toContain('rel="manifest" href="./manifest.webmanifest"');
    expect(html).toMatch(/rel="apple-touch-icon" href="\.\/icons\/icon-192\.png(?:\?[^" ]*)?"/);
  });

  test.each([
    ["icon-192.png", 192],
    ["icon-512.webp", 512]
  ])("ships a real %s with the declared dimensions", (filename, size) => {
    const image = readFileSync(resolve(clientRoot, "public/icons", filename));
    if(filename.endsWith('.png')){
      expect(image.subarray(1,4).toString()).toBe('PNG');
      expect(image.readUInt32BE(16)).toBe(size);
      expect(image.readUInt32BE(20)).toBe(size);
    }else{
      expect(image.subarray(0,4).toString()).toBe('RIFF');
      expect(image.subarray(8,12).toString()).toBe('WEBP');
      const kind=image.subarray(12,16).toString();
      if(kind==='VP8X'){
        expect(image.readUIntLE(24,3)+1).toBe(size);
        expect(image.readUIntLE(27,3)+1).toBe(size);
      }else if(kind==='VP8 '){
        expect(image.readUInt16LE(26)&0x3fff).toBe(size);
        expect(image.readUInt16LE(28)&0x3fff).toBe(size);
      }else{
        expect(kind).toBe('VP8L');
        const dimensions=image.readUInt32LE(21);
        expect((dimensions&0x3fff)+1).toBe(size);
        expect(((dimensions>>>14)&0x3fff)+1).toBe(size);
      }
    }
  });

  test("registers the worker only in a secure context", async () => {
    const register = vi.fn(async () => ({}));
    const serviceWorker = { register } as unknown as ServiceWorkerContainer;

    await registerServiceWorker({ isSecureContext: false, serviceWorker });
    expect(register).not.toHaveBeenCalled();

    await registerServiceWorker({ isSecureContext: true, serviceWorker });
    expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/" });
  });

  test("the worker caches only same-origin static assets and bypasses every API request", () => {
    const source = readFileSync(resolve(clientRoot, "public/sw.js"), "utf8");
    expect(source).toMatch(/pathname\.startsWith\("\/api\/"\)[\s\S]{0,100}return;/u);
    expect(source).toContain("request.destination");
    expect(source).toContain("url.origin !== self.location.origin");
    expect(source.match(/const APP_SHELL = \[([\s\S]*?)\];/u)?.[1]).not.toContain("/api/");
  });
});
