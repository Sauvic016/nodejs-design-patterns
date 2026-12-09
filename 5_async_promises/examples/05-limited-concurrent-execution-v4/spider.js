import { writeFile, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { exists, get, recursiveMkdir, urlToFilename, getPageLinks } from "./utils.js";

function saveFile(filename, content) {
  return recursiveMkdir(dirname(filename))
    .then(() => writeFile(filename, content))
    .then(() => content);
}

function download(url, filename) {
  console.log(`Downloading ${url} into ${filename}`);
  return get(url).then((content) => saveFile(filename, content));
}

const spidering = new Set();

function spiderLinks(currentUrl, body, maxDepth, queue) {
  if (maxDepth === 0) {
    return;
  }
  const links = getPageLinks(currentUrl, body);
  // const promises = links.map((link) => spider(link, maxDepth - 1));
  // return Promise.all(promises);
  links.forEach((link) => {
    if (!spidering.has(link)) {
      queue.pushTask(() => spider(link, maxDepth - 1, queue));
      spidering.add(link);
    }
  });
}

export function spider(url, maxDepth, queue) {
  const filename = urlToFilename(url);

  return exists(filename).then((alreadyExists) => {
    if (alreadyExists) {
      if (!filename.endsWith(".html")) {
        // ignore the non-html files
        return;
      }
      // if the page is already downloaded , read the contents and crawl the links
      return readFile(filename, "utf-8").then((fileContent) => spiderLinks(url, fileContent, maxDepth, queue));
    }

    return download(url, filename).then((content) => {
      if (filename.endsWith(".html")) {
        return spiderLinks(url, content.toString("utf8"), maxDepth);
      }
      return;
    });
  });
}
