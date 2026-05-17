export function greet(name: string): string {
  return `Hello, ${name}!`;
}

export function sum(values: readonly number[]): number {
  return values.reduce((acc, n) => acc + n, 0);
}
