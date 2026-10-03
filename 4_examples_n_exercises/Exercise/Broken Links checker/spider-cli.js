import { spider, brokenLinks } from "./spider.js";
import { TaskQueue } from "./taskQueue.js";

const url = process.argv[2];
const maxDepth = Number.parseInt(process.argv[3], 10) || 1;
const concurrency = Number.parseInt(process.argv[4], 10) || 2;

const spiderQueue = new TaskQueue(concurrency);
spiderQueue.on("error", console.error);
spiderQueue.on("empty", () => {
  console.log("\n--- Crawl Complete ---");
  console.log(`Found ${brokenLinks.length} broken links:`);
  console.log(brokenLinks);
});

console.log(`Starting Scout Crawler on ${url}...`);
spider(url, maxDepth, spiderQueue);
