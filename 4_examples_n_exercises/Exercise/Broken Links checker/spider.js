import { get, getPageLinks, head } from "./utils.js";

export const brokenLinks = [];
const spidering = new Set();

function spiderLinks(currentUrl, body, maxDepth, queue) {
  if (maxDepth === 0) {
    return;
  }
  const links = getPageLinks(currentUrl, body);
  if (links.length === 0) {
    return;
  }
  links.forEach((link) => {
    spider(link, maxDepth - 1, queue);
  });
}

export function spiderTask(url, maxDepth, queue, cb) {
  head(url, (err, response) => {
    if (err) {
      brokenLinks.push({ url, reason: err.message });
      return cb();
    }

    if (response.status === 404) {
      console.log(`[BROKEN] ${url}`);
      brokenLinks.push({ url, reason: "404 Not Found" });
      return cb();
    }
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return cb();
    }

    if (maxDepth === 0) {
      return cb();
    }
    get(url, (err, content) => {
      if (err) {
        brokenLinks.push({ url, reason: err.message });
        return cb();
      }
      spiderLinks(url, content.toString("utf8"), maxDepth, queue);
      cb();
    });
  });
}

export const spider = (url, maxDepth, queue) => {
  if (spidering.has(url)) {
    return;
  }
  spidering.add(url);
  queue.pushTask((done) => {
    spiderTask(url, maxDepth, queue, done);
  });
};
