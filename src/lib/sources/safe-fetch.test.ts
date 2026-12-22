import { describe, expect, it } from "vitest";
import { hostAllowed, isPrivateIp } from "./safe-fetch";
import { parseChaptersHtml, parseSearchHtml } from "./providers/anichin";

describe("safeFetch guards", () => {
  it("blocks private IPv4", () => {
    expect(isPrivateIp("127.0.0.1")).toBe(true);
    expect(isPrivateIp("10.1.2.3")).toBe(true);
    expect(isPrivateIp("169.254.169.254")).toBe(true);
    expect(isPrivateIp("172.20.0.1")).toBe(true);
    expect(isPrivateIp("192.168.1.1")).toBe(true);
    expect(isPrivateIp("8.8.8.8")).toBe(false);
  });

  it("blocks private IPv6", () => {
    expect(isPrivateIp("::1")).toBe(true);
    expect(isPrivateIp("fd00::1")).toBe(true);
    expect(isPrivateIp("::ffff:127.0.0.1")).toBe(true);
  });

  it("matches allowlist by exact host", () => {
    expect(hostAllowed("anichin.tv", ["anichin.tv"])).toBe(true);
    expect(hostAllowed("evil.anichin.tv", ["anichin.tv"])).toBe(false);
  });
});

describe("anichin parser", () => {
  const searchHtml = `<div class="listupd"><div class="bs"><div class="bsx"><a href="/series/x" title="X"><img src="https://anichin.tv/c.jpg"></a><span class="tt">X Title</span></div></div></div>`;

  it("parses search hits", () => {
    const hits = parseSearchHtml(searchHtml, "https://anichin.tv");
    expect(hits).toHaveLength(1);
    expect(hits[0].title).toBe("X Title");
    expect(hits[0].id).toBe("series/x");
  });

  const chapterHtml = `<div id="chapterlist"><ul><li><a href="/x-chapter-12/">Chapter 12</a></li><li><a href="/x-chapter-11/">Chapter 11</a></li></ul></div>`;

  it("parses chapter numbers", () => {
    const ch = parseChaptersHtml(chapterHtml, "https://anichin.tv");
    expect(ch.map((c) => c.number)).toEqual([12, 11]);
  });
});
