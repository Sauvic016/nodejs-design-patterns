import { readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { exists, get, getPageLinks, recursiveMkdir, urlToFilename } from "../utils.js";
import { LazyPromise } from "./LazyPromise.js";

function saveFile(filename, content) {
  return recursiveMkdir(dirname(filename))
    .then(() => writeFile(filename, content))
    .then(() => content);
}

function download(url, filename) {
  console.log(`Downloading ${url} into ${filename}`);
  return get(url).then((content) => saveFile(filename, content));
}

const seen = new Set();

function spiderLinks(url, body, maxDepth, queue) {
  if (maxDepth === 0) return;

  for (const link of getPageLinks(url, body)) {
    if (!seen.has(link)) {
      queue.pushTask(spider(link, maxDepth - 1, queue));
    }
  }
}

export function spider(url, maxDepth, queue) {
  seen.add(url);

  return new LazyPromise((resolve) => {
    const filename = urlToFilename(url);
    const isHtml = filename.endsWith(".html");

    resolve(
      exists(filename).then((alreadyExists) => {
        if (alreadyExists && !isHtml) return;

        const content = alreadyExists ? readFile(filename) : download(url, filename);
        return content.then((body) => {
          if (isHtml) spiderLinks(url, body.toString("utf8"), maxDepth, queue);
        });
      }),
    );
  });
}
