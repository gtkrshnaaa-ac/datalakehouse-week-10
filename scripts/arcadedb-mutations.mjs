import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { executeCommand, executeQuery, waitForServer } from "./lib/arcadedb.mjs";

const DATABASE = process.env.ARCADEDB_DATABASE ?? "db-07";
const EVIDENCE_DIR = process.env.EVIDENCE_DIR ?? "/workspace/docs/evidence";
const OUTPUT_DIR = path.join(EVIDENCE_DIR, "arcadedb");

const steps = [
  {
    name: "merge-person",
    query:
      "MERGE (p:Person {name: 'Grace Hopper'}) " +
      "ON CREATE SET p.created = true, p.visits = 1 " +
      "ON MATCH SET p.visits = p.visits + 1 " +
      "RETURN p.name AS name, p.visits AS visits",
  },
  {
    name: "merge-relationship",
    query:
      "MATCH (p:Person {name: 'Grace Hopper'}), (k:Person {name: 'Keanu Reeves'}) " +
      "MERGE (p)-[r:KNOWS]->(k) " +
      "ON CREATE SET r.since = 2026 " +
      "RETURN type(r) AS type, r.since AS since",
  },
  {
    name: "set-property",
    query:
      "MATCH (p:Person {name: 'Grace Hopper'}) " +
      "SET p.visits = p.visits + 1 " +
      "RETURN p.name AS name, p.visits AS visits",
  },
  {
    name: "detach-delete",
    query: "MATCH (p:Person {name: 'Grace Hopper'}) DETACH DELETE p",
  },
];

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  await waitForServer();

  const results = [];
  try {
    for (const step of steps) {
      const payload = await executeCommand(DATABASE, "cypher", step.query);
      results.push({ step: step.name, query: step.query, payload });
    }
  } finally {
    try {
      await executeCommand(
        DATABASE,
        "cypher",
        "MATCH (p:Person {name: 'Grace Hopper'}) DETACH DELETE p",
      );
    } catch {
      // Cleanup is best effort; the next bootstrap rebuilds the database.
    }
  }

  const countPayload = await executeQuery(
    DATABASE,
    "cypher",
    "MATCH (p:Person) RETURN count(p) AS totalPeople",
  );

  const summary = {
    generated_at: new Date().toISOString(),
    database: DATABASE,
    steps: results,
    final_person_count: Number(countPayload.result[0].totalPeople),
  };

  await writeFile(
    path.join(OUTPUT_DIR, "mutations.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
    "utf8",
  );

  console.log(`Mutation evidence written to ${OUTPUT_DIR}/mutations.json`);
  for (const result of results) {
    const detail = result.payload.stats
      ? `nodes=${result.payload.stats.nodesCreated} relationships=${result.payload.stats.relationshipsCreated}`
      : "ok";
    console.log(`  ${result.step}: ${detail}`);
  }
  console.log(`  final person count: ${summary.final_person_count}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
