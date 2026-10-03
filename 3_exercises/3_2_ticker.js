/*
Write a function that accepts a number and a callback as
the arguments.
The function will return an EventEmitter that emits an event called tick every 50 milliseconds until the number of milliseconds is passed from the invocation of the function.

The function will also call the callback when the number of milliseconds has passed,
providing, as the result, the total count of tick events emitted.
Hint:
you can use setTimeout() to schedule another setTimeout()
recursively.
*/

import { EventEmitter } from "node:events";

function tickerWithSetInterval(num, cb) {
  const event = new EventEmitter();
  let totalCount = 0;
  let timer = setInterval(() => {
    event.emit("tick");
    totalCount++;
  }, 50);
  setTimeout(() => {
    clearInterval(timer);
    cb(totalCount);
  }, num);
  return event;
}

// tickerWithSetInterval(200, (data) => {
//   console.log(`Lets see how many times it was called`, data);
// }).on("tick", () => console.log("called"));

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
  setTimeout(tick, 50);
  // process.nextTick(tick);
  return event;
}
ticker(200, (data) => {
  console.log(`Lets see how many times it was called`, data);
}).on("tick", () => console.log("called"));
