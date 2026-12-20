// Fisher-Yates on a fresh ID list. Batch random draws instead of calling crypto per card.
export function shuffle(ids: number[]) {
  const random = new Uint32Array(Math.min(ids.length, 16_384));
  let cursor = random.length;
  for (let size = ids.length; size > 1; size--) {
    const limit = 2 ** 32 - (2 ** 32 % size);
    let value: number;
    do {
      if (cursor === random.length) {
        crypto.getRandomValues(random);
        cursor = 0;
      }
      value = random[cursor++]!;
    } while (value >= limit);
    const index = value % size;
    [ids[size - 1], ids[index]] = [ids[index]!, ids[size - 1]!];
  }
  return ids;
}
