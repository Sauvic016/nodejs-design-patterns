import { writeFile, readFile } from "node:fs";
import { dirname } from "node:path";
import { exists, get, recursiveMkdir, urlToFilename, getPageLinks } from "./utils.js";

function saveFile(filename, content, afterSaveCb) {
  recursiveMkdir(dirname(filename), (err) => {
    if (err) {
      return afterSaveCb(err);
    }
    writeFile(filename, content, afterSaveCb);
  });
}

function download(url, filename, afterDownloadCb) {
  console.log(`Downloading ${url} into ${filename}`);

  get(url, (err, content) => {
    if (err) {
      return afterDownloadCb(err);
    }

    saveFile(filename, content, (err) => {
      if (err) {
        return afterDownloadCb(err);
      }
      afterDownloadCb(null, content);
    });
  });
}

function spiderLinks(currentUrl, body, maxDepth, cb) {
  if (maxDepth === 0) {
    // Remember Zalgo from Chapter 3?
    // To prevent that, this function is designed to always
    // invoke its callback asynchronously.
    return process.nextTick(cb);
  }
  const links = getPageLinks(currentUrl, body);
  if (links.length === 0) {
    return process.nextTick(cb);
  }

  function iterate(index) {
    if (index === links.length) {
      return cb();
    }
    spider(links[index], maxDepth - 1, (err) => {
      if (err) {
        return cb(err);
      }
      iterate(index + 1);
    });
  }
  iterate(0);
}

export function spider(url, maxDepth, cb) {
  const filename = urlToFilename(url);

  exists(filename, (err, alreadyExists) => {
    if (err) {
      return cb(err);
    }
    if (alreadyExists) {
      if (!filename.endsWith(".html")) {
        // ignore the non-html files
        return cb();
      }
      // if the page is already downloaded , read the contents and crawl the links
      return readFile(filename, "utf-8", (err, fileContent) => {
        if (err) {
          return cb(err);
        }
        return spiderLinks(url, fileContent, maxDepth, cb);
      });
    }
    const afterDownloadCb = (err, content) => {
      if (err) {
        return cb(err);
      }
      if (filename.endsWith(".html")) {
        return spiderLinks(url, content.toString("utf8"), maxDepth, cb);
      }
      return cb();
    };
    download(url, filename, afterDownloadCb);
  });
}
