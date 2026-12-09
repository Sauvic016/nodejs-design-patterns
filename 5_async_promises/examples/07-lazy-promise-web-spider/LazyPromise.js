export class LazyPromise extends Promise {
  // Chained promises use the native constructor, whose executor runs immediately.
  static get [Symbol.species]() {
    return Promise;
  }

  #start;

  constructor(executor) {
    if (typeof executor !== "function") {
      throw new TypeError("LazyPromise executor must be a function");
    }

    let start;
    super((resolve) => {
      start = () => resolve(new Promise(executor));
    });
    this.#start = start;
  }

  then(onFulfilled, onRejected) {
    const start = this.#start;
    this.#start = undefined;
    start?.();
    return super.then(onFulfilled, onRejected);
  }
}
