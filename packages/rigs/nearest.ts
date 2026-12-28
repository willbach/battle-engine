// A bounded max heap keeps the nearest K slots without sorting the whole army.
// Equal distances favor the lower slot for stable selection at the boundary.
export class Nearest {
  readonly ids: Uint32Array;
  private distances: Float64Array;
  count = 0;
  private cap: number;
  constructor(capacity: number) {
    this.ids = new Uint32Array(capacity);
    this.distances = new Float64Array(capacity);
    this.cap = capacity;
  }
  reset(cap: number) {
    this.count = 0;
    this.cap = Math.min(cap, this.ids.length);
  }
  private farther(i: number, d: number, id: number) {
    return (
      this.distances[i] > d || (this.distances[i] === d && this.ids[i] > id)
    );
  }
  private copy(to: number, from: number) {
    this.ids[to] = this.ids[from];
    this.distances[to] = this.distances[from];
  }
  add(id: number, d: number) {
    let i = this.count;
    if (i < this.cap) {
      this.count++;
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (this.farther(parent, d, id)) break;
        this.copy(i, parent);
        i = parent;
      }
    } else {
      if (!this.farther(0, d, id)) return;
      i = 0;
      while (i * 2 + 1 < this.count) {
        let child = i * 2 + 1;
        if (
          child + 1 < this.count &&
          this.farther(child + 1, this.distances[child], this.ids[child])
        )
          child++;
        if (!this.farther(child, d, id)) break;
        this.copy(i, child);
        i = child;
      }
    }
    this.distances[i] = d;
    this.ids[i] = id;
  }
}
