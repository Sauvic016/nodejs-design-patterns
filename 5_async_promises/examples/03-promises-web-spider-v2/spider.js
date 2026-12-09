// import { readFile, writeFile } from "node:fs/promises";
// import { dirname } from "node:path";
// import { exists, get, getPageLinks, recursiveMkdir, urlToFilename } from "./utils.js";

// function saveFile(filename, content) {
//   return recursiveMkdir(dirname(filename))
//     .then(() => writeFile(filename, content))
//     .then(() => content);
// }

// function download(url, filename) {
//   console.log(`Downloading ${url} into ${filename}`);
//   return get(url).then((content) => saveFile(filename, content));
// }

// function spiderLinks(currentUrl, body, maxDepth) {
//   let promise = Promise.resolve();
//   if (maxDepth === 0) {
//     return promise;
//   }

//   const links = getPageLinks(currentUrl, body);
//   for (const link of links) {
//     promise = promise.then(() => spider(link, maxDepth - 1));
//   }

//   return promise;
// }

// export function spider(url, maxDepth) {
//   const filename = urlToFilename(url);

//   return exists(filename).then((alreadyExists) => {
//     if (alreadyExists) {
//       if (!filename.endsWith(".html")) {
//         // ignoring non-HTML resources
//         return;
//       }

//       return readFile(filename, "utf8").then((fileContent) => spiderLinks(url, fileContent, maxDepth));
//     }

//     // if file does not exist, download it
//     return download(url, filename).then((fileContent) => {
//       // if the file is an HTML file, spider it
//       if (filename.endsWith(".html")) {
//         return spiderLinks(url, fileContent.toString("utf8"), maxDepth);
//       }
//       // otherwise, stop here
//       return;
//     });
//   });
// }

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

function spiderLinks(currentUrl, body, maxDepth) {
  let promise = Promise.resolve();

  if (maxDepth === 0) {
    return promise;
  }
  const links = getPageLinks(currentUrl, body);
  return links.reduce((previous, link) => previous.then(() => spider(link, maxDepth - 1)), promise);
}

export function spider(url, maxDepth) {
  const filename = urlToFilename(url);

  return exists(filename).then((alreadyExists) => {
    if (alreadyExists) {
      if (!filename.endsWith(".html")) {
        // ignore the non-html files
        return;
      }
      // if the page is already downloaded , read the contents and crawl the links
      return readFile(filename, "utf-8").then((fileContent) => {
        return spiderLinks(url, fileContent, maxDepth);
      });
    }

    return download(url, filename).then((content) => {
      if (filename.endsWith(".html")) {
        return spiderLinks(url, content.toString("utf8"), maxDepth);
      }
      return;
    });
  });
}
