//  callback unlimited concurrent execution pattern

const tasks = [
  /* ... */
];

let completed = 0;
for (const task of tasks) {
  task(() => {
    if (++completed === tasks.length) {
      finish();
    }
  });
}
function finish() {
  // all the tasks completed
}

// ---------------------------

function makeSampleTask(name) {
  return (cb) => {
    console.log(`${name} started`);
    setTimeout(() => {
      console.log(`${name} completed`);
      cb();
    }, Math.random() * 2000);
  };
}

const taskList = [
  makeSampleTask("task a"),
  makeSampleTask("task b"),
  makeSampleTask("task c"),
  makeSampleTask("task d"),
  makeSampleTask("task e"),
];

let completedTask = 0;

for (const task of taskList) {
  task(() => {
    if (++completedTask == taskList.length) {
      return finishTaskCallback();
    }
  });
}

function finishTaskCallback() {
  console.log("all tasks executed");
}
