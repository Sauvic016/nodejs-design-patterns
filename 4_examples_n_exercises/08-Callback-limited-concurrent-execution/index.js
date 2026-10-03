// Limiting Concurrency

const tasks = [
  /*  */
];

const concurrency = 2;
let running = 0;
let completed = 0;
let nextTaskIndex = 0;

function next() {
  while (running < concurrency && nextTaskIndex < tasks.length) {
    const task = task[nextTaskIndex++];
    task(() => {
      if (++completed === tasks.length) {
        return finish();
      }
      running--;
      next();
    });
    running++;
  }
}

next();
function finish() {
  //  all the tasks completed
}
