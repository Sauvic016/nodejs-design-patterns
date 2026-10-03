import { writeFile, readFile } from "node:fs";
import { dirname } from "node:path";
import { exists, get, recursiveMkdir, urlToFilename, getPageLinks } from "./utils.js";

function saveFile(filename, content, cb) {
  recursiveMkdir(dirname(filename), (err) => {
    if (err) {
      return cb(err);
    }
    writeFile(filename, content, cb);
  });
}

function download(url, filename, cb) {
  console.log(`Downloading ${url} into ${filename}`);

  get(url, (err, content) => {
    if (err) {
      return cb(err);
    }

    saveFile(filename, content, (err) => {
      if (err) {
        return cb(err);
      }
      cb(null, content);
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

  // function linkExplorer(link,done) {
  //    spider(link, maxDepth - 1, done)
  //  }

  iterateSeries(links, (link, done) => spider(link, maxDepth - 1, done), cb);
}

function iterateSeries(collection, iteratorCallback, finalCallback) {
  function iterate(index) {
    if (index === collection.length) {
      return finalCallback();
    }
    iteratorCallback(collection[index], (err) => {
      if (err) {
        return finalCallback(err);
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
        return cb();
      }
      return readFile(filename, "utf-8", (err, fileContent) => {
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
