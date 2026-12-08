import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const JENA_URL = (process.env.JENA_URL ?? "http://jena:3030").replace(/\/$/, "");
const EVIDENCE_DIR = process.env.EVIDENCE_DIR ?? "/workspace/docs/evidence";
const QUERY_DIR = process.env.JENA_QUERY_DIR ?? "/workspace/lab/jena/queries";
const DATASET = process.env.JENA_DATASET ?? "CHEESE";
const ENDPOINT = `${JENA_URL}/${DATASET}/query`;
const OUTPUT_DIR = path.join(EVIDENCE_DIR, "jena");

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForFuseki() {
  for (let attempt = 1; attempt <= 60; attempt += 1) {
    try {
      const response = await fetch(`${JENA_URL}/$/ping`);
      if (response.ok) {
        return;
      }
    } catch {
      // The endpoint is not ready yet.
    }
    await sleep(1000);
  }
  throw new Error(`Fuseki did not become ready at ${JENA_URL}`);
}

async function runSparql(query, accept) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Accept: accept,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ query }).toString(),
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`SPARQL request failed with HTTP ${response.status}: ${body.slice(0, 500)}`);
  }

  return {
    contentType: response.headers.get("content-type") ?? "",
    body,
  };
}

function summarizeJson(payload) {
  if (typeof payload.boolean === "boolean") {
    return { type: "ASK", value: payload.boolean };
  }

  const bindings = payload.results?.bindings ?? [];
  const vars = payload.head?.vars ?? [];
  return { type: "SELECT", rows: bindings.length, vars };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  await waitForFuseki();

  const countResult = await runSparql(
    "SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }",
    "application/sparql-results+json",
  );
  const countPayload = JSON.parse(countResult.body);
  const tripleCount = Number(countPayload.results.bindings[0].triples.value);

  const queryFiles = (await readdir(QUERY_DIR))
    .filter((fileName) => fileName.endsWith(".rq"))
    .sort();

  const entries = [];

  for (const fileName of queryFiles) {
    const query = await readFile(path.join(QUERY_DIR, fileName), "utf8");
    const result = await runSparql(
      query,
      "application/sparql-results+json, text/turtle;q=0.9, text/plain;q=0.8",
    );
    const stem = fileName.replace(/\.rq$/, "");

    if (result.contentType.includes("sparql-results+json")) {
      const payload = JSON.parse(result.body);
      const summary = summarizeJson(payload);
      const evidenceFile = `${stem}.json`;
      await writeFile(
        path.join(OUTPUT_DIR, evidenceFile),
        `${JSON.stringify(payload, null, 2)}\n`,
        "utf8",
      );
      entries.push({ file: fileName, evidence: evidenceFile, ...summary });
    } else {
      const evidenceFile = `${stem}.ttl`;
      await writeFile(path.join(OUTPUT_DIR, evidenceFile), result.body, "utf8");
      entries.push({
        file: fileName,
        evidence: evidenceFile,
        type: "CONSTRUCT",
        bytes: Buffer.byteLength(result.body),
      });
    }
  }

  const summary = {
    generated_at: new Date().toISOString(),
    endpoint: ENDPOINT,
    dataset: DATASET,
    triple_count: tripleCount,
    queries: entries,
  };

  await writeFile(
    path.join(OUTPUT_DIR, "summary.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
    "utf8",
  );

  console.log(`Jena evidence written to ${OUTPUT_DIR}`);
  console.log(`  triples: ${tripleCount}`);
  for (const entry of entries) {
    const detail =
      entry.type === "ASK"
        ? `value=${entry.value}`
        : entry.type === "SELECT"
          ? `rows=${entry.rows}`
          : `bytes=${entry.bytes}`;
    console.log(`  ${entry.file}: ${entry.type} ${detail}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
