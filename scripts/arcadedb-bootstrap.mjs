import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  databaseExists,
  executeCommand,
  executeQuery,
  serverCommand,
  splitStatements,
  waitForServer,
} from "./lib/arcadedb.mjs";

const DATABASE = process.env.ARCADEDB_DATABASE ?? "db-07";
const LAB_DIR = process.env.ARCADEDB_LAB_DIR ?? "/workspace/lab/arcadedb";
const EVIDENCE_DIR = process.env.EVIDENCE_DIR ?? "/workspace/docs/evidence";
const OUTPUT_DIR = path.join(EVIDENCE_DIR, "arcadedb");

const schemaFile = path.join(LAB_DIR, "schema", "00-schema.sql");
const indexFile = path.join(LAB_DIR, "schema", "01-indexes.sql");
const dataFile = path.join(LAB_DIR, "cypher", "01-movie-graph.cypher");

async function runStatements(filePath, language) {
  const statements = splitStatements(await readFile(filePath, "utf8"));
  for (const [index, statement] of statements.entries()) {
    try {
      await executeCommand(DATABASE, language, statement);
    } catch (error) {
      throw new Error(`${path.basename(filePath)} statement ${index + 1}: ${error.message}`);
    }
  }
  return statements.length;
}

async function countVertices(label) {
  const payload = await executeQuery(DATABASE, "cypher", `MATCH (n:${label}) RETURN count(n) AS count`);
  return Number(payload.result[0].count);
}

async function countEdges(type) {
  const payload = await executeQuery(
    DATABASE,
    "cypher",
    `MATCH ()-[r:${type}]->() RETURN count(r) AS count`,
  );
  return Number(payload.result[0].count);
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  await waitForServer();

  if (await databaseExists(DATABASE)) {
    await serverCommand(`drop database ${DATABASE}`);
  }
  await serverCommand(`create database ${DATABASE}`);

  const schemaStatements = await runStatements(schemaFile, "sql");
  const dataStatements = await runStatements(dataFile, "cypher");
  const indexStatements = await runStatements(indexFile, "sql");

  const counts = {
    Person: await countVertices("Person"),
    Movie: await countVertices("Movie"),
    Company: await countVertices("Company"),
    ACTED_IN: await countEdges("ACTED_IN"),
    DIRECTED: await countEdges("DIRECTED"),
    WORKS_AT: await countEdges("WORKS_AT"),
    KNOWS: await countEdges("KNOWS"),
  };

  const summary = {
    generated_at: new Date().toISOString(),
    database: DATABASE,
    statements: {
      schema: schemaStatements,
      data: dataStatements,
      indexes: indexStatements,
    },
    counts,
  };

  await writeFile(
    path.join(OUTPUT_DIR, "bootstrap.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
    "utf8",
  );

  console.log(`ArcadeDB database ${DATABASE} provisioned`);
  console.log(`  schema statements: ${schemaStatements}`);
  console.log(`  data statements  : ${dataStatements}`);
  console.log(`  index statements : ${indexStatements}`);
  for (const [name, count] of Object.entries(counts)) {
    console.log(`  ${name.padEnd(10)}: ${count}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
