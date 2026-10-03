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
import { EventEmitter } from "node:events";

// === 1. The TaskQueue (Unchanged) ===
class TaskQueue extends EventEmitter {
  constructor(concurrency) {
    super();
    this.concurrency = concurrency;
    this.running = 0;
    this.queue = [];
  }

  pushTask(task) {
    this.queue.push(task);
    process.nextTick(this.next.bind(this));
    return this;
  }

  next() {
    if (this.running === 0 && this.queue.length === 0) {
      return this.emit("empty");
    }
    while (this.running < this.concurrency && this.queue.length > 0) {
      const task = this.queue.shift();
      task((err) => {
        if (err) this.emit("error", err);
        this.running--;
        process.nextTick(this.next.bind(this));
      });
      this.running++;
    }
  }
}

// === 2. The File Reader (Unchanged) ===
function keywordChecker(filePath, keyword, cb) {
  readFile(filePath, "utf8", (err, content) => {
    if (err) return cb(err);
    if (content.includes(keyword)) return cb(null, basename(filePath));
    return cb();
  });
}

// === 3. The Flattened Recursive Find ===
function recursiveFind(dir, keyword, cb) {
  const result = [];
  const queue = new TaskQueue(4);
  let hasErrored = false;

  // --- Global Error & Success Handlers ---
  queue.on("error", (err) => {
    if (!hasErrored) {
      hasErrored = true;
      cb(err);
    }
  });

  queue.on("empty", () => {
    if (!hasErrored) {
      cb(null, result);
    }
  });

  // --- Helper A: Process a Single File ---
  function processFile(fullPath, doneFile) {
    keywordChecker(fullPath, keyword, (err, filename) => {
      if (err) return doneFile(err);
      if (filename) result.push(filename);

      doneFile(); // Signal queue that file is done
    });
  }

  // --- Helper B: Process a Single Directory ---
  function processDirectory(currentDir, doneDir) {
    readdir(currentDir, { withFileTypes: true }, (err, dirents) => {
      if (err) return doneDir(err);

      dirents.forEach((dirent) => {
        const fullPath = join(currentDir, dirent.name);

        if (dirent.isFile() && dirent.name.includes(".txt")) {
          // Flattened! Push a clean reference to our helper.
          queue.pushTask((doneFile) => processFile(fullPath, doneFile));
        } else if (dirent.isDirectory()) {
          explore(fullPath);
        }
      });

      doneDir(); // Signal queue that directory scan is done
    });
  }

  // --- Entry Point ---
  function explore(currentDir) {
    // Flattened! Push a clean reference to our helper.
    queue.pushTask((doneDir) => processDirectory(currentDir, doneDir));
  }

  explore(dir);
}

const folderPath = fileURLToPath(new URL("./myDir/", import.meta.url));

recursiveFind(folderPath, "batman", (err, files) => {
  if (err) return console.error("Search failed:", err);
  console.log("Matching files:", files);
});
