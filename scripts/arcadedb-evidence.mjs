import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { executeQuery, waitForServer } from "./lib/arcadedb.mjs";

const DATABASE = process.env.ARCADEDB_DATABASE ?? "db-07";
const LAB_DIR = process.env.ARCADEDB_LAB_DIR ?? "/workspace/lab/arcadedb";
const EVIDENCE_DIR = process.env.EVIDENCE_DIR ?? "/workspace/docs/evidence";
const QUERY_DIR = path.join(LAB_DIR, "queries");
const OUTPUT_DIR = path.join(EVIDENCE_DIR, "arcadedb");

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  await waitForServer();

  const queryFiles = (await readdir(QUERY_DIR))
    .filter((fileName) => fileName.endsWith(".cypher"))
    .sort();

  const entries = [];

  for (const fileName of queryFiles) {
    const query = await readFile(path.join(QUERY_DIR, fileName), "utf8");
    const payload = await executeQuery(DATABASE, "cypher", query);
    const stem = fileName.replace(/\.cypher$/, "");
    const evidenceFile = `${stem}.json`;

    await writeFile(
      path.join(OUTPUT_DIR, evidenceFile),
      `${JSON.stringify(payload, null, 2)}\n`,
      "utf8",
    );

    entries.push({
      file: fileName,
      evidence: evidenceFile,
      returned: payload.returned ?? 0,
      truncated: payload.truncated === true,
    });
  }

  const summary = {
    generated_at: new Date().toISOString(),
    database: DATABASE,
    queries: entries,
  };

  const parameterizedQuery =
    "MATCH (p:Person) " +
    "WHERE p.name = $name AND p.born >= $minBorn " +
    "RETURN p.name AS name, p.born AS born";
  const parameterizedPayload = await executeQuery(DATABASE, "cypher", parameterizedQuery, {
    name: "Keanu Reeves",
    minBorn: 1960,
  });
  await writeFile(
    path.join(OUTPUT_DIR, "parameterized.json"),
    `${JSON.stringify(
      {
        query: parameterizedQuery,
        params: { name: "Keanu Reeves", minBorn: 1960 },
        payload: parameterizedPayload,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
  summary.parameterized = {
    evidence: "parameterized.json",
    returned: parameterizedPayload.returned ?? 0,
  };

  await writeFile(
    path.join(OUTPUT_DIR, "summary.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
    "utf8",
  );

  console.log(`ArcadeDB evidence written to ${OUTPUT_DIR}`);
  for (const entry of entries) {
    console.log(`  ${entry.file}: rows=${entry.returned}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
