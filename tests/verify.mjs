import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  executeCommand,
  executeQuery,
  getServerInfo,
  waitForServer,
} from "../scripts/lib/arcadedb.mjs";

const JENA_URL = (process.env.JENA_URL ?? "http://jena:3030").replace(/\/$/, "");
const EVIDENCE_DIR = process.env.EVIDENCE_DIR ?? "/workspace/docs/evidence";
const DATABASE = process.env.ARCADEDB_DATABASE ?? "db-07";

const checks = [];

function record(id, area, description, expected, actual, passed) {
  checks.push({
    id,
    area,
    description,
    expected: String(expected),
    actual: String(actual),
    passed: Boolean(passed),
  });
}

function expectEqual(id, area, description, expected, actual) {
  record(id, area, description, expected, actual, String(expected) === String(actual));
}

function expectTrue(id, area, description, actual) {
  record(id, area, description, "true", actual, actual === true);
}

async function sparql(query, accept = "application/sparql-results+json") {
  const response = await fetch(`${JENA_URL}/CHEESE/query`, {
    method: "POST",
    headers: {
      Accept: accept,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ query }).toString(),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`Jena query failed with HTTP ${response.status}: ${body.slice(0, 400)}`);
  }
  return { body, contentType: response.headers.get("content-type") ?? "" };
}

async function sparqlValue(query, variable) {
  const result = await sparql(query);
  const payload = JSON.parse(result.body);
  return payload.results.bindings[0][variable].value;
}

async function cypherValue(query, variable) {
  const payload = await executeQuery(DATABASE, "cypher", query);
  return payload.result[0][variable];
}

async function cypherRows(query) {
  const payload = await executeQuery(DATABASE, "cypher", query);
  return payload.returned ?? 0;
}

async function main() {
  await mkdir(EVIDENCE_DIR, { recursive: true });
  await waitForServer();

  const jenaInfo = await (await fetch(`${JENA_URL}/$/server`)).json();
  const jenaVersion = String(jenaInfo.version ?? "unknown");

  const arcadeInfo = await getServerInfo();
  const arcadeVersion = String(arcadeInfo.version ?? "").split(" ")[0];
  const javaVersion = (
    await readFile(path.join(EVIDENCE_DIR, "jena", "java-version.txt"), "utf8")
  )
    .split("\n")[0]
    .trim();

  expectEqual("JENA-01", "Jena runtime", "Fuseki server version", "6.3.0", jenaVersion);
  expectEqual(
    "JENA-02",
    "Jena data",
    "Triple count in the default graph",
    "7744",
    await sparqlValue("SELECT (COUNT(*) AS ?n) WHERE { ?s ?p ?o }", "n"),
  );
  expectEqual(
    "JENA-03",
    "Jena data",
    "Cheese resources",
    "271",
    await sparqlValue(
      "SELECT (COUNT(?cheese) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> }",
      "n",
    ),
  );
  expectEqual(
    "JENA-04",
    "Jena data",
    "Distinct cheese country resources",
    "20",
    await sparqlValue(
      "SELECT (COUNT(DISTINCT ?country) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://data.kasabi.com/dataset/cheese/schema/country> ?country }",
      "n",
    ),
  );
  expectEqual(
    "JENA-05",
    "Jena data",
    "Countries with an English label",
    "18",
    await sparqlValue(
      "SELECT (COUNT(DISTINCT ?country) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://data.kasabi.com/dataset/cheese/schema/country> ?country . ?country <http://www.w3.org/2000/01/rdf-schema#label> ?label . FILTER(lang(?label) = \"en\") }",
      "n",
    ),
  );
  expectEqual(
    "JENA-06",
    "Jena data",
    "PDO certified cheeses",
    "192",
    await sparqlValue(
      "SELECT (COUNT(?cheese) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://data.kasabi.com/dataset/cheese/schema/certification> <http://data.kasabi.com/dataset/cheese/schema/PDO> }",
      "n",
    ),
  );
  expectEqual(
    "JENA-07",
    "Jena data",
    "PGI certified cheeses",
    "39",
    await sparqlValue(
      "SELECT (COUNT(?cheese) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://data.kasabi.com/dataset/cheese/schema/certification> <http://data.kasabi.com/dataset/cheese/schema/PGI> }",
      "n",
    ),
  );
  expectEqual(
    "JENA-08",
    "Jena query",
    "English cheese labels",
    "310",
    await sparqlValue(
      "SELECT (COUNT(?label) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://www.w3.org/2000/01/rdf-schema#label> ?label . FILTER(lang(?label) = \"en\") }",
      "n",
    ),
  );

  const askPayload = JSON.parse(
    (
      await sparql(
        "ASK { <http://data.kasabi.com/dataset/cheese/halloumi> a <http://data.kasabi.com/dataset/cheese/schema/Cheese> }",
      )
    ).body,
  );
  expectTrue("JENA-09", "Jena query", "Halloumi is typed as a cheese", askPayload.boolean);

  expectEqual(
    "JENA-10",
    "Jena query",
    "Cypriot cheeses",
    "1",
    await sparqlValue(
      "SELECT (COUNT(?cheese) AS ?n) WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://data.kasabi.com/dataset/cheese/schema/country> <http://data.kasabi.com/dataset/europe/cyprus> }",
      "n",
    ),
  );

  const construct = await sparql(
    "CONSTRUCT { ?cheese <http://www.w3.org/2000/01/rdf-schema#label> ?label } WHERE { ?cheese a <http://data.kasabi.com/dataset/cheese/schema/Cheese> ; <http://data.kasabi.com/dataset/cheese/schema/country> <http://data.kasabi.com/dataset/europe/cyprus> ; <http://www.w3.org/2000/01/rdf-schema#label> ?label . FILTER(lang(?label) = \"en\") }",
    "text/turtle",
  );
  record(
    "JENA-11",
    "Jena query",
    "CONSTRUCT returns a Turtle graph containing Halloumi",
    "contains halloumi",
    construct.body.includes("halloumi") ? "contains halloumi" : "missing halloumi",
    construct.body.includes("halloumi") && construct.contentType.includes("turtle"),
  );

  expectEqual(
    "ARC-01",
    "ArcadeDB runtime",
    "ArcadeDB server version",
    "26.11.1",
    arcadeVersion,
  );
  expectEqual(
    "ARC-02",
    "ArcadeDB graph",
    "Person vertices",
    "6",
    await cypherValue("MATCH (n:Person) RETURN count(n) AS n", "n"),
  );
  expectEqual(
    "ARC-03",
    "ArcadeDB graph",
    "Movie vertices",
    "2",
    await cypherValue("MATCH (n:Movie) RETURN count(n) AS n", "n"),
  );
  expectEqual(
    "ARC-04",
    "ArcadeDB graph",
    "Company vertices",
    "2",
    await cypherValue("MATCH (n:Company) RETURN count(n) AS n", "n"),
  );
  expectEqual(
    "ARC-05",
    "ArcadeDB graph",
    "ACTED_IN edges",
    "6",
    await cypherValue("MATCH ()-[r:ACTED_IN]->() RETURN count(r) AS n", "n"),
  );
  expectEqual(
    "ARC-06",
    "ArcadeDB graph",
    "DIRECTED edges",
    "4",
    await cypherValue("MATCH ()-[r:DIRECTED]->() RETURN count(r) AS n", "n"),
  );
  expectEqual(
    "ARC-07",
    "ArcadeDB graph",
    "WORKS_AT edges",
    "3",
    await cypherValue("MATCH ()-[r:WORKS_AT]->() RETURN count(r) AS n", "n"),
  );
  expectEqual(
    "ARC-08",
    "ArcadeDB graph",
    "KNOWS edges",
    "4",
    await cypherValue("MATCH ()-[r:KNOWS]->() RETURN count(r) AS n", "n"),
  );
  expectEqual(
    "ARC-09",
    "ArcadeDB graph",
    "Total edges",
    "17",
    await cypherValue("MATCH ()-[r]->() RETURN count(r) AS n", "n"),
  );
  expectEqual(
    "ARC-10",
    "Cypher query",
    "ACTED_IN rows",
    "6",
    await cypherRows(
      "MATCH (p:Person)-[r:ACTED_IN]->(m:Movie) RETURN p.name AS actor, r.role AS role, m.title AS movie",
    ),
  );
  expectEqual(
    "ARC-11",
    "Cypher query",
    "Two-hop KNOWS rows",
    "2",
    await cypherRows(
      "MATCH (a:Person {name: 'Keanu Reeves'})-[:KNOWS]->(b:Person)-[:KNOWS]->(c:Person) RETURN b.name AS middle, c.name AS end",
    ),
  );
  expectEqual(
    "ARC-12",
    "Cypher query",
    "People without an ACTED_IN edge",
    "3",
    await cypherValue(
      "MATCH (p:Person) OPTIONAL MATCH (p)-[:ACTED_IN]->(m:Movie) WITH p, m WHERE m IS NULL RETURN count(p) AS n",
      "n",
    ),
  );

  const actorCounts = await executeQuery(
    DATABASE,
    "cypher",
    "MATCH (p:Person)-[:ACTED_IN]->(m:Movie) WITH m, collect(p.name) AS actors RETURN m.title AS movie, size(actors) AS n ORDER BY movie",
  );
  const actorCountValues = actorCounts.result.map((row) => Number(row.n)).join(",");
  expectEqual("ARC-13", "Cypher query", "Actors per movie", "3,3", actorCountValues);

  expectEqual(
    "ARC-14",
    "Cypher query",
    "Variable-length reachable rows",
    "4",
    await cypherRows(
      "MATCH p = (a:Person {name: 'Keanu Reeves'})-[:KNOWS*1..2]->(b:Person) RETURN b.name AS reachable, length(p) AS hops",
    ),
  );

  const averageBirth = Number(await cypherValue("MATCH (p:Person) RETURN avg(p.born) AS n", "n"));
  record(
    "ARC-15",
    "Cypher query",
    "Average birth year",
    "1962.6667",
    averageBirth.toFixed(4),
    Math.abs(averageBirth - 1962.6666666666667) < 0.0001,
  );

  const parameterized = await executeQuery(
    DATABASE,
    "cypher",
    "MATCH (p:Person) WHERE p.name = $name AND p.born >= $minBorn RETURN p.name AS name, p.born AS born",
    { name: "Keanu Reeves", minBorn: 1960 },
  );
  expectEqual("ARC-16", "Cypher query", "Parameterised query rows", "1", parameterized.returned);

  const indexes = await executeCommand(DATABASE, "sql", "SELECT name FROM schema:indexes");
  const indexNames = indexes.result.map((row) => row.name);
  const requiredIndexes = ["Person[name]", "Movie[title]", "Company[name]"];
  const missingIndexes = requiredIndexes.filter((name) => !indexNames.includes(name));
  record(
    "ARC-17",
    "ArcadeDB schema",
    "Property indexes exist",
    requiredIndexes.join(", "),
    missingIndexes.length === 0 ? requiredIndexes.join(", ") : `missing ${missingIndexes.join(", ")}`,
    missingIndexes.length === 0,
  );

  const mutationEvidence = JSON.parse(
    await readFile(path.join(EVIDENCE_DIR, "arcadedb", "mutations.json"), "utf8"),
  );
  expectEqual(
    "ARC-18",
    "Cypher mutation",
    "Person count after temporary MERGE and DELETE",
    "6",
    mutationEvidence.final_person_count,
  );

  const passed = checks.filter((check) => check.passed).length;
  const failed = checks.length - passed;

  const report = {
    generated_at: new Date().toISOString(),
    environment: {
      jena_version: jenaVersion,
      arcadedb_version: arcadeVersion,
      java_runtime: javaVersion,
      database: DATABASE,
    },
    summary: {
      total: checks.length,
      passed,
      failed,
    },
    checks,
  };

  await writeFile(
    path.join(EVIDENCE_DIR, "verification.json"),
    `${JSON.stringify(report, null, 2)}\n`,
    "utf8",
  );

  const lines = [
    "# Automated Verification Report",
    "",
    `Generated at: ${report.generated_at}`,
    "",
    "## Environment",
    "",
    "| Component | Version |",
    "| --- | --- |",
    `| Apache Jena Fuseki | ${jenaVersion} |`,
    `| ArcadeDB | ${arcadeVersion} |`,
    `| Java runtime | ${javaVersion} |`,
    `| ArcadeDB database | ${DATABASE} |`,
    "",
    "## Results",
    "",
    `Summary: ${passed} of ${checks.length} checks passed, ${failed} failed.`,
    "",
    "| ID | Area | Assertion | Expected | Actual | Status |",
    "| --- | --- | --- | --- | --- | --- |",
    ...checks.map(
      (check) =>
        `| ${check.id} | ${check.area} | ${check.description} | ${check.expected} | ${check.actual} | ${check.passed ? "PASS" : "FAIL"} |`,
    ),
    "",
  ];

  await writeFile(path.join(EVIDENCE_DIR, "verification.md"), lines.join("\n"), "utf8");

  console.log(`verification: ${passed}/${checks.length} checks passed`);
  for (const check of checks) {
    if (!check.passed) {
      console.error(`FAIL ${check.id} ${check.description}: expected ${check.expected}, got ${check.actual}`);
    }
  }

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exitCode = 1;
});
