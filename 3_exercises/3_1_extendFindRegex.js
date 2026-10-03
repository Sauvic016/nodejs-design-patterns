import { EventEmitter } from "node:events";

import { readFile } from "node:fs";

class FindRegex extends EventEmitter {
  constructor(regex) {
    super();
    this.regex = regex;
    this.files = [];
  }
  addFile(file) {
    this.files.push(file);
    return this;
  }
  find() {
    const currentFiles = [...this.files]; //[...this.files] solves the state consistency problem by freezing which files belong to that particular find() invocation.
    process.nextTick(() => this.emit("find", currentFiles));
    // process.nextTick(() => this.emit("find", this.files)); // this.files will use whatever this.files contains when the nextTick callback actually runs.
    for (const file of this.files) {
      readFile(file, "utf8", (err, content) => {
        if (err) {
          return this.emit("error", err);
        }
        this.emit("fileread", file);
        const match = content.match(this.regex);
        if (match) {
          for (const elem of match) {
            this.emit("found", file, elem);
          }
        }
      });
    }
    return this;
  }

  findWSetImmediate() {
    const currentFiles = [...this.files];

    setImmediate(() => {
      this.emit("find", currentFiles);

      for (const file of currentFiles) {
        readFile(file, "utf8", (err, content) => {
          if (err) {
            return this.emit("error", err);
          }

          this.emit("fileread", file);

          const match = content.match(this.regex);

          if (match) {
            for (const elem of match) {
              this.emit("found", file, elem);
            }
          }
        });
      }
    });

    return this;
  }
}

const findRegexInstance = new FindRegex(/hello [\w.]+/);

findRegexInstance
  .addFile(new URL("../fileA.txt", import.meta.url))
  .addFile(new URL("../fileB.json", import.meta.url))
  .find()
  .on("find", (files) => files.map((file) => console.log(file)))
  .on("found", (file, match) => console.log(`Matched "${match}" in file ${file}`))
  .on("error", (err) => console.error(`Error emitted ${err.message}`));
