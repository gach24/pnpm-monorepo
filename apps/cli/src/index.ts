#!/usr/bin/env node
import { greet, sum } from "@repo/utils";

const name = process.argv[2] ?? "world";
console.log(greet(name));
console.log("sum(1..5) =", sum([1, 2, 3, 4, 5]));
