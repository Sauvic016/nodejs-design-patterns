/*
File concatenation: Write the implementation of concatFiles(), a
callback-style function that takes two or more paths to text files in the
filesystem and a destination file:
function concatFiles (srcFile1, srcFile2, srcFile3, ... ,
dest, cb) {
// ...
}
This function must copy the contents of every source file into the
destination file, respecting the order of the files, as provided by the
arguments list. For instance, given two files, if the first file contains
foo and the second file contains bar, the function should write foobar
(and not barfoo) in the destination file. Note that the preceding
example signature is not valid JavaScript syntax: you need to find a
different way to handle an arbitrary number of arguments
*/

import { readFile, writeFile, appendFile } from "node:fs";

function appendSourceFile(sourceFile, destinationFile, cb) {
  readFile(sourceFile, "utf-8", (err, filecontent) => {
    if (err) {
      return cb(err);
    }

    appendFile(destinationFile, filecontent, cb);
  });
}

const concatFiles = (...args) => {
  const cb = args.pop();
  const destinationFile = args.pop();
  const sourceFiles = args;

  if (sourceFiles.length === 0) {
    return process.nextTick(cb);
  }

  let currentIndex = 0;

  writeFile(destinationFile, "", (err) => {
    if (err) {
      return cb(err);
    }
    appendNextFile();
  });

  function appendNextFile() {
    if (currentIndex === sourceFiles.length) {
      return cb(null);
    }
    const currentSourcefile = sourceFiles[currentIndex];
    appendSourceFile(currentSourcefile, destinationFile, (err) => {
      if (err) {
        return cb(err);
      }
      currentIndex++;
      appendNextFile();
    });
  }
};

concatFiles("./source1.txt", "./source2.txt", "./source3.txt", "./final.txt", (err) => {
  if (err) {
    console.error("Error: ", err);
    process.exit(1);
  }
  console.log("all the file reading is done ");
});

// concatFiles(
//   "./final.txt",
//   (err) => {
//     if (err) {
//       console.error("Error: ", err);
//       process.exit(1);
//     }
//     console.log("all the file reading is done ");
//   },
//   "./source1.txt",
//   "./source2.txt",
// );
