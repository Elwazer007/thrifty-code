import { readFile, writeFile } from "node:fs/promises";
const queues = new Map();
export function withdraw(file, amount) {
  const run = (queues.get(file) ?? Promise.resolve()).then(async () => {
    const w = JSON.parse(await readFile(file, "utf8"));
    if (w.balance < amount) throw new Error("insufficient funds");
    w.balance -= amount; await writeFile(file, JSON.stringify(w)); return w.balance;
  });
  queues.set(file, run.catch(() => {})); return run;
}
