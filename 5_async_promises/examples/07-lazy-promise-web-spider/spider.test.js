import assert from "node:assert/strict";
import { mkdtemp, readFile, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { LazyPromise } from "./LazyPromise.js";
import { TaskQueue } from "./TaskQueue.js";
import { spider } from "./spider.js";

test("starts queued crawls lazily and keeps crawling after a rejected task", async (t) => {
  const previousDirectory = process.cwd();
  const tempRoot = await realpath(tmpdir());
  const directory = await mkdtemp(join(tempRoot, "lazy-spider-"));
  t.after(async () => {
    process.chdir(previousDirectory);
    const target = await realpath(directory);
    assert.equal(dirname(target), tempRoot);
    await rm(target, { recursive: true });
  });
  process.chdir(directory);

  const queue = new TaskQueue(1);
  const requests = [];
  const errors = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    const path = new URL(url).pathname;
    requests.push([path, queue.running]);
    if (path === "/") {
      return new Response('<a href="/broken.html">Broken</a><a href="/child.html">Child</a><a href="/child.html">Repeat</a>');
    }
    if (path === "/broken.html") {
      return new Response(null, { status: 404, statusText: "Not Found" });
    }
    return new Response('<a href="/too-deep.html">Too deep</a>');
  });

  queue.on("error", (error) => errors.push(error.message));
  const empty = new Promise((resolve) => queue.once("empty", resolve));
  const task = spider("https://example.test/", 1, queue);
  assert.ok(task instanceof LazyPromise);
  queue.pushTask(task);
  assert.deepEqual(requests, []);
  await empty;

  assert.deepEqual(requests, [["/", 1], ["/broken.html", 1], ["/child.html", 1]]);
  assert.deepEqual(errors, ["Failed to fetch https://example.test/broken.html: Not Found"]);
  assert.equal(await readFile(join("example.test", "child.html"), "utf8"), '<a href="/too-deep.html">Too deep</a>');
});
