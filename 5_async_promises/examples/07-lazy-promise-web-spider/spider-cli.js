import { TaskQueue } from "./TaskQueue.js";
import { spider } from "./spider.js";

const [url, depth = "1", limit = "2"] = process.argv.slice(2);
const maxDepth = Number(depth);
const concurrency = Number(limit);

if (!url || !Number.isSafeInteger(maxDepth) || maxDepth < 0 || !Number.isSafeInteger(concurrency) || concurrency < 1) {
  console.error("Usage: node spider-cli.js <url> [maxDepth >= 0] [concurrency >= 1]");
  process.exitCode = 1;
} else {
  const queue = new TaskQueue(concurrency);
  queue.on("error", (error) => {
    console.error(error);
    process.exitCode = 1;
  });
  queue.on("empty", () => {
    if (!process.exitCode) console.log("Download complete");
  });
  queue.pushTask(spider(url, maxDepth, queue));
}
