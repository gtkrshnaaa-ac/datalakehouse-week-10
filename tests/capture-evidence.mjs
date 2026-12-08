import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const JENA_URL = (process.env.JENA_URL ?? "http://jena:3030").replace(/\/$/, "");
const ARCADEDB_URL = (process.env.ARCADEDB_URL ?? "http://arcadedb:2480").replace(/\/$/, "");
const ARCADEDB_PASSWORD = process.env.ARCADEDB_ROOT_PASSWORD ?? "arcadedb-lab-07";
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? "/workspace/docs/evidence/screenshots";

const jenaQuery = `PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX cheese: <http://data.kasabi.com/dataset/cheese/schema/>
SELECT ?cheese ?label WHERE {
  ?cheese a cheese:Cheese ;
          rdfs:label ?label .
  FILTER(lang(?label) = "en")
}
ORDER BY ?label
LIMIT 10`;

const arcadeTableQuery = `MATCH (p:Person)-[r:ACTED_IN]->(m:Movie)
RETURN p.name AS actor, r.role AS role, m.title AS movie
ORDER BY movie, actor`;

const arcadeGraphQuery = "MATCH (n)-[r]->(m) RETURN n, r, m LIMIT 100";

const arcadeAggregationQuery = `MATCH (p:Person)-[r:WORKS_AT]->(c:Company)
RETURN c.name AS company, r.department AS department, count(p) AS employees
ORDER BY company, employees DESC`;

async function shot(page, fileName) {
  const filePath = path.join(SCREENSHOT_DIR, fileName);
  await page.screenshot({
    path: filePath,
    type: "jpeg",
    quality: 80,
    fullPage: false,
  });
  console.log(`captured ${fileName}`);
}

async function setCodeMirrorValue(page, value) {
  await page.evaluate((query) => {
    window.document.querySelector(".CodeMirror").CodeMirror.setValue(query);
  }, value);
  await page.waitForTimeout(400);
}

async function main() {
  await mkdir(SCREENSHOT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ["--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    locale: "en-US",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);

  await page.goto(JENA_URL, { waitUntil: "networkidle" });
  await page.getByText("/CHEESE", { exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(page, "01-fuseki-datasets.jpg");

  await page.goto(`${JENA_URL}/#/dataset/CHEESE/query`, { waitUntil: "networkidle" });
  await page.locator(".CodeMirror").waitFor();
  await page.addStyleTag({
    content:
      ".toast-container { display: none !important; } " +
      ".yasr_btn.select_geo { display: none !important; }",
  });
  await page.locator("#sparql-endpoint").fill("/CHEESE/query");
  await page.locator("#sparql-endpoint").press("Enter");
  await setCodeMirrorValue(page, jenaQuery);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, "02-fuseki-query-editor.jpg");

  await page.locator('button[aria-label="Run query"]').click();
  await page.waitForFunction(
    () => document.querySelectorAll(".yasr_results table tbody tr").length >= 10,
  );
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const results = document.querySelector(".yasr_results");
    if (results) {
      results.scrollIntoView({ block: "start" });
    }
  });
  await page.waitForTimeout(500);
  await shot(page, "03-fuseki-query-results.jpg");

  await page.goto(ARCADEDB_URL, { waitUntil: "networkidle" });
  await page.locator("#inputUserName").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(page, "04-arcadedb-login.jpg");

  await page.locator("#inputUserName").fill("root");
  await page.locator("#inputUserPassword").fill(ARCADEDB_PASSWORD);
  await page.locator("button.login-submit-btn").click();
  await page.locator("#inputLanguage").waitFor();
  await page.getByText("VERTICES", { exact: false }).first().waitFor();
  await page.waitForTimeout(1000);

  await page.locator(".vertical-tab").filter({ hasText: "DATABASE" }).first().click();
  await page.waitForTimeout(1500);
  await page.locator(".sidebar-badge-name:visible").filter({ hasText: "Person" }).click();
  await page.waitForTimeout(1000);
  await shot(page, "05-arcadedb-schema.jpg");

  await page.locator(".vertical-tab").filter({ hasText: "QUERY" }).first().click();
  await page.waitForSelector("#inputLanguage");
  await page.waitForTimeout(800);
  await page.selectOption("#inputLanguage", { label: "Open Cypher (New Native Engine)" });
  await setCodeMirrorValue(page, arcadeTableQuery);
  await page.locator("button.editor-run-btn").click();
  await page.getByText("Showing 1 to 6 of 6 entries", { exact: false }).waitFor();
  await page.waitForTimeout(800);
  await shot(page, "06-arcadedb-query-table.jpg");

  await setCodeMirrorValue(page, arcadeGraphQuery);
  await page.locator("button.editor-run-btn").click();
  await page.getByText("Showing 1 to 17 of 17 entries", { exact: false }).waitFor();
  await page.getByText("Graph", { exact: true }).first().click();
  await page.waitForTimeout(4000);
  await shot(page, "07-arcadedb-graph.jpg");

  await page.getByText("Table", { exact: true }).first().click();
  await setCodeMirrorValue(page, arcadeAggregationQuery);
  await page.locator("button.editor-run-btn").click();
  await page.getByText("Showing 1 to 2 of 2 entries", { exact: false }).waitFor();
  await page.waitForTimeout(800);
  await shot(page, "08-arcadedb-aggregation.jpg");

  await context.close();
  await browser.close();
  console.log("screenshot capture complete");
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exitCode = 1;
});
