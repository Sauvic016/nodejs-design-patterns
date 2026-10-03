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

  const tasks = links.map((link) => {
    return function (done) {
      spider(link, maxDepth - 1, done);
    };
  });

  function iterate(index) {
    if (index === links.length) {
      return cb();
    }
    const task = tasks[index];
    task((err) => {
      if (err) {
        return cb(err);
      }
      iterate(index + 1);
    });
  }
  iterate(0);

  // const tasks = links.map(link => {
  //   return function(done) {
  //     spider(link, maxDepth - 1, (err) => {
  //       if (err) {
  //        return cb(err);
  //       }
  //       done();
  //     })
  //   }
  // })

  // function iterate(index) {
  //   if (index === links.length) {
  //     return cb();
  //   }
  //   const task = tasks[index];
  //    task(() => iterate(index + 1))
  // }
  // iterate(0);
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
