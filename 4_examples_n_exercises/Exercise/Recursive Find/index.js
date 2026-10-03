// Write recursiveFind(), a callback-style function that
// takes a path to a directory in the local filesystem and a keyword, as per
// the following signature:
// function recursiveFind(dir, keyword, cb) { /* ... */ }
// The function must find all the text files within the given directory that
// contain the given keyword in the file contents. The list of matching
// files should be returned using the callback when the search is
// completed. If no matching file is found, the callback must be invoked
// with an empty array. As an example, test case, if you have the files
// foo.txt, bar.txt, and baz.txt in myDir and the keyword 'batman' is
// contained in the files foo.txt and baz.txt, you should be able to run
// the following code:
// recursiveFind('myDir', 'batman', console.log)
// // should print ['foo.txt', 'baz.txt']
// Bonus points if you make the search recursive (it looks for text files in
// any subdirectory as well). Extra bonus points if you manage to
// perform the search within different files and subdirectories
// concurrently but be careful to keep the number of concurrent tasks
// under control!

import { fileURLToPath } from "node:url";
import { readdir, readFile } from "node:fs";
import { join, basename } from "node:path";

function keywordChecker(filePath, keyword, cb) {
  readFile(filePath, "utf8", (err, content) => {
    if (err) {
      return cb(err);
    }

    if (content.includes(keyword)) {
      const filename = basename(filePath);
      return cb(null, filename);
    }
    return cb();
  });
}
function recursiveFind(dir, keyword, cb) {
  const result = [];

  let pending = 0;
  let hasErrored = false;
  function isCompleted() {
    if (pending === 0 && !hasErrored) {
      return cb(null, result);
    }
  }

  function explore(currentDir) {
    pending++;
    readdir(currentDir, { withFileTypes: true }, (err, dirents) => {
      pending--;

      if (err) {
        if (!hasErrored) {
          hasErrored = true;
          return cb(err);
        }
        return;
      }

      dirents.forEach((dirent) => {
        const fullPath = join(currentDir, dirent.name);

        if (dirent.isFile() && dirent.name.includes(".txt")) {
          pending++;
          keywordChecker(fullPath, keyword, (err, filename) => {
            pending--;
            if (err) {
              if (!hasErrored) {
                hasErrored = true;
                return cb(err);
              }
              return;
            }
            if (filename) {
              result.push(filename);
            }
            isCompleted();
          });
        } else if (dirent.isDirectory()) {
          explore(fullPath);
        }
      });
      isCompleted();
    });
  }
  explore(dir);
}

const folderPath = fileURLToPath(new URL("./myDir/", import.meta.url));

recursiveFind(folderPath, "batman", console.log);
