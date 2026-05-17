import express from "express";
import { greet } from "@repo/utils";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.get("/", (_req, res) => {
  res.json({ message: greet("world") });
});

app.listen(port, () => {
  console.log(`api listening on http://localhost:${port}`);
});
