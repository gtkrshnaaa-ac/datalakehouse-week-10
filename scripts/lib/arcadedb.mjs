const BASE_URL = (process.env.ARCADEDB_URL ?? "http://arcadedb:2480").replace(/\/$/, "");
const USER = process.env.ARCADEDB_ROOT_USER ?? "root";
const PASSWORD = process.env.ARCADEDB_ROOT_PASSWORD ?? "arcadedb-lab-07";
const AUTH_HEADER = `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString("base64")}`;

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function request(path, { method = "GET", body, authenticated = true } = {}) {
  const headers = { Accept: "application/json" };
  if (authenticated) {
    headers.Authorization = AUTH_HEADER;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${method} ${path} failed with HTTP ${response.status}: ${text.slice(0, 800)}`);
  }

  return text.length === 0 ? null : JSON.parse(text);
}

export async function waitForServer() {
  for (let attempt = 1; attempt <= 60; attempt += 1) {
    try {
      const response = await fetch(`${BASE_URL}/api/v1/ready`);
      if (response.ok) {
        return;
      }
    } catch {
      // The server is still starting.
    }
    await sleep(1000);
  }
  throw new Error(`ArcadeDB did not become ready at ${BASE_URL}`);
}

export async function serverCommand(command) {
  return request("/api/v1/server", {
    method: "POST",
    body: { command },
  });
}

export async function databaseExists(database) {
  const payload = await request(`/api/v1/exists/${encodeURIComponent(database)}`);
  return payload.result === true;
}

export async function getServerInfo() {
  return request("/api/v1/server");
}

export async function executeCommand(database, language, command, params) {
  return request(`/api/v1/command/${encodeURIComponent(database)}`, {
    method: "POST",
    body: params === undefined ? { language, command } : { language, command, params },
  });
}

export async function executeQuery(database, language, command, params) {
  return request(`/api/v1/query/${encodeURIComponent(database)}`, {
    method: "POST",
    body: params === undefined ? { language, command } : { language, command, params },
  });
}

export function splitStatements(source) {
  return source
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      return trimmed !== "" && !trimmed.startsWith("//") && !trimmed.startsWith("--");
    })
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}
