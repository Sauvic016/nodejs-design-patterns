function ticker(ms, cb) {
  const event = new EventEmitter();
  const start = Date.now();
  let totalCount = 0;

  function tick() {
    const elapsed = Date.now() - start;

    if (elapsed >= ms) {
      cb(totalCount);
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
ticker(200, (data) => {
  console.log(`Lets see how many times it was called`, data);
}).on("tick", () => console.log("called"));
