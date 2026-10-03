/*
3.5 Disk bloat finder: Create a function that accepts the path to a folder
on the local file system and identifies the largest file within that folder.
For extra credit, enhance the function to search recursively through
subfolders. Hint: you can use the node:fs module for this task,
specifically the stats() function to determine if a path is a directory or
file and to get the file size in bytes, and the readdir() function to list
the contents of a directory.

*/

import { stat, readdir } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function getLargestFile(folderPath, cb) {
  let largest = Number.MIN_SAFE_INTEGER;
  let largestFilePath = "";
  let total = 0;
  readdir(folderPath, { recursive: true }, (err, files) => {
    if (err) {
      return cb(err);
    }
    if (files.length === 0) {
      return cb(null, {
        largest: 0,
        largestFilePath: "",
      });
    }
    // Force two stat() calls to fail
    files.push("__missing_file_1__.txt");
    files.push("__missing_file_2__.txt");

    files.forEach((file) => {
      const completeFile = path.resolve(folderPath, file);
      stat(completeFile, (err, stats) => {
        if (err) {
          console.log("stat failed:", completeFile);
          return cb(err);
        }
        if (stats.isFile()) {
          // check content
          const size = stats.size;
          console.log(size);
          // greater than largest,  update largest
          if (size > largest) {
            largest = size;
            largestFilePath = completeFile;
          }
        }
        total++;
        if (total == files.length) {
          cb(null, { largest, largestFilePath });
        }
      });
    });
  });
}

function getLargestFileLTS(folderPath, cb) {
  readdir(folderPath, { recursive: true }, (err, files) => {
    if (err) {
      return cb(err);
    }
    if (files.length === 0) {
      return cb(null, {
        largest: 0,
        largestFilePath: "",
      });
    }

    let largest = -Infinity;
    let largestFilePath = "";
    let pending = files.length;
    let finished = false;

    // Force two stat() calls to fail
    files.push("__missing_file_1__.txt");
    files.push("__missing_file_2__.txt");

    files.forEach((file) => {
      const completeFile = path.resolve(folderPath, file);

      stat(completeFile, (err, stats) => {
        if (finished) return;

        if (err) {
          finished = true;
          return cb(err);
        }

        if (stats.isFile() && stats.size > largest) {
          largest = stats.size;
          largestFilePath = completeFile;
        }

        pending--;

        if (pending === 0) {
          finished = true;

          cb(null, {
            largest: largestFilePath ? largest : 0,
            largestFilePath,
          });
        }
      });
    });
  });
}

//not recursive and fails twice
function findLargestFile(dirPath, cb) {
  readdir(dirPath, (err, data) => {
    if (err) {
      return cb(err);
    }

    // data.push("__missing_file_1__.txt");
    // data.push("__missing_file_2__.txt");
    try {
      let largestFileSize = 0;
      let largestFilePath = "";
      let total = 0;
      for (const d of data) {
        const fullPath = dirPath + "/" + d;
        stat(fullPath, (err, result) => {
          if (err) {
            return cb(err);
          }
          if (result.isFile()) {
            if (result.size > largestFileSize) {
              largestFileSize = result.size;
              largestFilePath = fullPath;
            }
          }
          total += 1;
          if (total === data.length) {
            cb(null, { largestFileSize, largestFilePath });
          }
        });
      }
    } catch (err) {
      // Does not catch errors later passed to stat's callback
      console.log("got the async error lol does not work like that", err);
      return cb(err);
    }
  });
}
const folderPath = fileURLToPath(new URL("../../7_Frontend_System_Design/", import.meta.url));

// let callbackCount = 0;
// getLargestFileLTS(folderPath, (err, result) => {
//   // if (err) {
//   //   return console.error(err);
//   // }
//   // console.log("result", result);
//   // callbackCount++;

//   // console.log("callback invocation:", callbackCount);

//   if (err) {
//     return console.error(err.message);
//   }

//   console.log(result);
// });

findLargestFile(folderPath, (err, result) => {
  if (err) {
    console.log(err);
    return;
  }
  console.log("done", result);
});
