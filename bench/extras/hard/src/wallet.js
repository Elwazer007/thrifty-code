import { readFile, writeFile } from "node:fs/promises";

// Withdraws cents from the wallet JSON file and returns the new balance.
export async function withdraw(file, amount) {
  const wallet = JSON.parse(await readFile(file, "utf8"));
  if (wallet.balance < amount) throw new Error("insufficient funds");
  wallet.balance -= amount;
  await writeFile(file, JSON.stringify(wallet));
  return wallet.balance;
}
