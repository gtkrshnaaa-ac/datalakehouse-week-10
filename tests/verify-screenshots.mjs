import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const EVIDENCE_DIR = process.env.EVIDENCE_DIR ?? "/workspace/docs/evidence";
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? path.join(EVIDENCE_DIR, "screenshots");
const WIDTH = 1920;
const HEIGHT = 1080;
const MIN_BYTES = 20_000;

const descriptions = new Map([
  [
    "01-fuseki-datasets.jpg",
    "Fuseki dataset catalogue showing the /CHEESE dataset and server version 6.3.0.",
  ],
  [
    "02-fuseki-query-editor.jpg",
    "SPARQL editor with the English-label query and the /CHEESE/query endpoint.",
  ],
  [
    "03-fuseki-query-results.jpg",
    "Result table for the ten English-labelled cheeses returned by the query.",
  ],
  [
    "04-arcadedb-login.jpg",
    "ArcadeDB Studio sign-in page at http://localhost:2480.",
  ],
  [
    "05-arcadedb-schema.jpg",
    "Database view for db-07 showing the Person type, its properties, and the name index.",
  ],
  [
    "06-arcadedb-query-table.jpg",
    "OpenCypher ACTED_IN query with the six actor, role, and movie rows.",
  ],
  [
    "07-arcadedb-graph.jpg",
    "Graph view of the 17-edge projection with its nine connected vertices; the orphan company remains visible in the schema count.",
  ],
  [
    "08-arcadedb-aggregation.jpg",
    "OpenCypher aggregation of employees by company and department.",
  ],
]);

function jpegSize(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }

    const segmentLength = buffer.readUInt16BE(offset + 2);
    const isStartOfFrame =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isStartOfFrame) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      };
    }

    if (segmentLength < 2) {
      return null;
    }
    offset += 2 + segmentLength;
  }

  return null;
}

async function main() {
  await mkdir(SCREENSHOT_DIR, { recursive: true });

  const available = new Set(await readdir(SCREENSHOT_DIR));
  const entries = [];
  const failures = [];

  for (const [fileName, description] of descriptions) {
    if (!available.has(fileName)) {
      failures.push(`${fileName}: missing`);
      continue;
    }

    const filePath = path.join(SCREENSHOT_DIR, fileName);
    const [buffer, fileStat] = await Promise.all([readFile(filePath), stat(filePath)]);
    const dimensions = jpegSize(buffer);

    if (fileStat.size < MIN_BYTES) {
      failures.push(`${fileName}: ${fileStat.size} bytes is below ${MIN_BYTES}`);
    }
    if (!dimensions) {
      failures.push(`${fileName}: not a readable JPEG`);
    } else if (dimensions.width !== WIDTH || dimensions.height !== HEIGHT) {
      failures.push(
        `${fileName}: ${dimensions.width}x${dimensions.height} does not match ${WIDTH}x${HEIGHT}`,
      );
    }

    entries.push({
      file: fileName,
      description,
      width: dimensions?.width ?? null,
      height: dimensions?.height ?? null,
      bytes: fileStat.size,
      captured_at: fileStat.mtime.toISOString(),
      sha256: createHash("sha256").update(buffer).digest("hex"),
    });
  }

  const unexpected = [...available].filter(
    (fileName) => /\.(jpg|jpeg|png)$/i.test(fileName) && !descriptions.has(fileName),
  );
  for (const fileName of unexpected) {
    failures.push(`${fileName}: unexpected screenshot file`);
  }

  const manifest = {
    generated_at: new Date().toISOString(),
    viewport: { width: WIDTH, height: HEIGHT },
    format: "JPEG quality 80",
    capture_tool: "Playwright 1.65.2 in Docker",
    summary: {
      expected: descriptions.size,
      present: entries.length,
      failed: failures.length,
    },
    screenshots: entries,
  };

  await writeFile(
    path.join(SCREENSHOT_DIR, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  const lines = [
    "# Visual Evidence",
    "",
    `Generated at: ${manifest.generated_at}`,
    "",
    `All screenshots were captured with ${manifest.capture_tool} at ${WIDTH}x${HEIGHT} ` +
      `and stored as ${manifest.format}.`,
    "",
    `Present: ${entries.length} of ${descriptions.size}. Failures: ${failures.length}.`,
    "",
  ];

  for (const entry of entries) {
    lines.push(
      `## ${entry.file}`,
      "",
      entry.description,
      "",
      `Dimensions: ${entry.width}x${entry.height}. Size: ${entry.bytes} bytes. ` +
        `SHA-256: \`${entry.sha256}\`.`,
      "",
      `![${entry.file}](screenshots/${entry.file})`,
      "",
    );
  }

  await writeFile(path.join(EVIDENCE_DIR, "screenshots.md"), lines.join("\n"), "utf8");

  console.log(`screenshots: ${entries.length}/${descriptions.size} valid`);
  for (const entry of entries) {
    console.log(
      `  ${entry.file}: ${entry.width}x${entry.height}, ${entry.bytes} bytes`,
    );
  }

  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(`FAIL ${failure}`);
    }
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exitCode = 1;
});
