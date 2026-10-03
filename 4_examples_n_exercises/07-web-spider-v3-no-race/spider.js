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
    return process.nextTick(cb);
  }
  const links = getPageLinks(currentUrl, body);

  if (links.length === 0) {
    return process.nextTick(cb);
  }

  let completed = 0;
  let hasErrors = false;

  function done(err) {
    if (err) {
      hasErrors = true;
      return cb(err);
    }
    if (++completed === links.length && !hasErrors) {
      return cb();
    }
  }

  links.forEach((link) => {
    spider(link, maxDepth - 1, done);
  });
}

const spidering = new Set();

export function spider(url, maxDepth, cb) {
  if (spidering.has(url)) {
    return process.nextTick(cb);
  }

  spidering.add(url);

  const filename = urlToFilename(url);

  exists(filename, (err, alreadyExists) => {
    if (err) {
      return cb(err);
    }
    if (alreadyExists) {
      if (!filename.endsWith(".html")) {
        return cb();
      }
      return readFile(filename, "utf8", (err, fileContent) => {
        if (err) {
          return cb(err);
        }
        return spiderLinks(url, fileContent, maxDepth, cb);
      });
    }

    download(url, filename, (err, content) => {
      if (err) {
        return cb(err);
      }
      if (filename.endsWith(".html")) {
        return spiderLinks(url, content.toString("utf8"), maxDepth, cb);
      }
      return cb();
    });
  });
}
