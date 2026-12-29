import { fileURLToPath } from "node:url";
import { GoldenCaseSchema, type GoldenCase } from "./golden-case.schema.ts";
import { readFileSync } from "node:fs";

const DEFAULT_PATH = fileURLToPath(new URL("./cases.jsonl", import.meta.url));

export function loadGoldenCases(path: string = DEFAULT_PATH): GoldenCase[] {
  const raw = readFileSync(path, "utf8");

  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines.map((line, index) => {
    let json: unknown;
    try {
      json = JSON.parse(line);
    } catch (error) {
      throw new Error(
        `cases.jsonl linha ${index + 1}: JSON inválido - ${String(error)}`,
      );
    }

    const parsed = GoldenCaseSchema.safeParse(json);
    if (!parsed.success) {
      throw new Error(
        `cases.jsonl linha ${index + 1}: caso inválido — ${parsed.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; ")}`,
      );
    }
    return parsed.data;
  });
}
