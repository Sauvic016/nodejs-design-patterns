import { writeFile } from "node:fs";
import { dirname } from "node:path";
import { exists, get, recursiveMkdir, urlToFilename } from "./utils.js";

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

    saveFile(filename, content, afterDownloadCb);

    // // if we want to return the content
    // saveFile(filename, content, (err) => {
    //   if (err) {
    //     return afterDownloadCb(err);
    //   }
    //   afterDownloadCb(null, content);
    // });
  });
}

export function spider(url, finalCallback) {
  const filename = urlToFilename(url);
  exists(filename, (err, alreadyExists) => {
    if (err) {
      return finalCallback(err);
    }
    if (alreadyExists) {
      return finalCallback(null, filename, false);
    }
    const afterDownloadCb = (err /* , content */) => {
      if (err) {
        return finalCallback(err);
      }
      // console.log("content returned in Buffer though we were not handling it in spider.js ", content);
      finalCallback(null, filename, true);
    };
    download(url, filename, afterDownloadCb);
  });
}
