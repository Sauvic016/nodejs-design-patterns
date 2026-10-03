import { EventEmitter } from "node:events";

function ticker(ms, cb) {
  const event = new EventEmitter();
  const start = Date.now();
  let totalCount = 0;

  function tick() {
    const now = Date.now();
    if (now % 5 === 0) {
      const error = new Error("Timestamp is divisible by 5");
      // 'error' is a special event name, if no listener is registered for 'error' , node throws
      event.emit("error", error);
      cb(error, null);
      return;
    }
    const elapsed = now - start;

    if (elapsed >= ms) {
      cb(null, totalCount);
      return;
    }

    event.emit("tick");
    totalCount++;

    setTimeout(tick, 50);
  }
  setTimeout(tick, 0);
  // process.nextTick(tick);
  return event;
}
ticker(200, (err, data) => {
  if (err) {
    console.error(`Download failed: ${err.message}`);
    return;
  }
  console.log(`Lets see how many times it was called`, data);
}).on("tick", () => console.log("called"));
// .on("error", (msg) => console.log("msg", msg));
