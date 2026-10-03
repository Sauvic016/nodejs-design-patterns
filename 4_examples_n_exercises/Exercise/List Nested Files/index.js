import { readdir } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

function listNestedFiles(dir, cb) {
  const allFiles = [];
  let pending = 0;
  let hasErrored = false;

  function checkDone() {
    if (pending === 0 && !hasErrored) {
      cb(null, allFiles);
    }
  }
  function explore(currentDir) {
    pending++;

    readdir(currentDir, { withFileTypes: true }, (err, dirents) => {
      pending--;

      if (hasErrored) return;

      if (err) {
        hasErrored = true;
        return cb(err);
      }

      for (const dirent of dirents) {
        const fullPath = join(currentDir, dirent.name);

        if (dirent.isDirectory()) {
          explore(fullPath);
        } else {
          allFiles.push(fullPath);
        }
      }
      checkDone();
    });
  }

  explore(dir);
}

const folderPath = fileURLToPath(new URL("../List Nested Files", import.meta.url));

listNestedFiles(folderPath, (err, files) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.table(files);
});
