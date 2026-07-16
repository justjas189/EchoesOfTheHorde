export class ObjectPool {
  constructor(factory, initialSize = 0) {
    this.factory = factory;
    this.available = [];

    for (let index = 0; index < initialSize; index += 1) {
      this.available.push(this.factory());
    }
  }

  acquire() {
    return this.available.pop() ?? this.factory();
  }

  release(item) {
    this.available.push(item);
  }

  recycleInactive(activeItems) {
    let writeIndex = 0;

    for (const item of activeItems) {
      if (item.isActive) {
        activeItems[writeIndex] = item;
        writeIndex += 1;
      } else {
        this.release(item);
      }
    }

    activeItems.length = writeIndex;
  }

  releaseAll(activeItems) {
    for (const item of activeItems) {
      item.deactivate();
      this.release(item);
    }
    activeItems.length = 0;
  }

  get size() {
    return this.available.length;
  }
}
