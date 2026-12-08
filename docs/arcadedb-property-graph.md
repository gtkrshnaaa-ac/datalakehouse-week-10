# ArcadeDB Property Graph Workflow

## Objective

This part of the laboratory creates a property graph in ArcadeDB, applies the
schema required by the lecture notes, loads a movie graph, and exercises the
OpenCypher query patterns from the ArcadeDB Cypher tutorial. The database is
named `db-07` to match the lecture.

ArcadeDB is a multi-model database. The same server can expose graph, document,
key-value, search, vector, and time-series models. This laboratory uses the
graph model with OpenCypher, the query language that informed the ISO/IEC
39075:2024 GQL standard.

## Schema

The schema follows the lecture exactly: three vertex types and four edge types.
Property declarations are added so that indexes can be created on the labels
used by the query catalogue.

| Type | Kind | Properties |
| --- | --- | --- |
| `Person` | vertex | `name`, `born`, `city` |
| `Movie` | vertex | `title`, `released`, `budget` |
| `Company` | vertex | `name`, `founded`, `country` |
| `ACTED_IN` | edge | `role` |
| `DIRECTED` | edge | none |
| `WORKS_AT` | edge | `department` |
| `KNOWS` | edge | `since` |

The DDL is stored in `lab/arcadedb/schema/00-schema.sql`. The indexes are
created with:

```sql
CREATE INDEX ON Person (name) NOTUNIQUE;
CREATE INDEX ON Movie (title) NOTUNIQUE;
CREATE INDEX ON Company (name) NOTUNIQUE;
```

## Dataset

The graph has 10 vertices and 17 edges:

| Element | Count |
| --- | ---: |
| Person | 6 |
| Movie | 2 |
| Company | 2 |
| ACTED_IN | 6 |
| DIRECTED | 4 |
| WORKS_AT | 3 |
| KNOWS | 4 |

The six people are Keanu Reeves, Carrie-Anne Moss, Laurence Fishburne, Lana
Wachowski, Lilly Wachowski, and Joel Silver. The two movies are The Matrix
(1999) and The Matrix Reloaded (2003). The two companies are Warner Bros. and
Village Roadshow Pictures.

The graph is a teaching dataset derived from the sample in the ArcadeDB Cypher
tutorial. Cast, director, and studio links follow the public credits of the two
films at a simplified level. The `KNOWS` edges are illustrative and are not
claims about the private relationships of the people represented. The graph is
not a complete or authoritative film database.

## Provisioning

The lecture installs ArcadeDB from a binary archive and starts it with
`server.sh`. This laboratory uses the official `arcadedata/arcadedb:26.11.1`
image, which runs the same server and Studio at the same release. The first-run
interactive root password prompt is replaced by
`-Darcadedb.server.rootPassword` in `ARCADEDB_SETTINGS`, so `deploy.sh` remains
non-interactive while keeping the same authentication model.

`deploy.sh` starts ArcadeDB, then runs `scripts/arcadedb-bootstrap.mjs` in the
tools container. The bootstrap performs a deterministic rebuild:

1. Drop `db-07` if it exists.
2. Create `db-07`.
3. Execute the SQL schema statements.
4. Execute the Cypher data statements.
5. Create the property indexes.
6. Count vertices and edges and write `docs/evidence/arcadedb/bootstrap.json`.

The script uses the ArcadeDB HTTP API with HTTP Basic authentication. The
default local password is `arcadedb-lab-07` and is stored in the generated
`.env` file, which is excluded from version control.

The Studio login is available at `http://localhost:2480/` with user `root`.
The database appears as `db-07`.

## Query catalogue

All queries are stored in `lab/arcadedb/queries`. The evidence exporter runs
each file through `POST /api/v1/query/db-07` and writes the complete JSON
response to `docs/evidence/arcadedb`.

| Query | Pattern | Purpose | Rows |
| --- | --- | --- | ---: |
| `q01-all-people.cypher` | MATCH | List every person | 6 |
| `q02-filter-born.cypher` | WHERE | Filter people born after 1963 | 4 |
| `q03-acted-in.cypher` | relationship | List actors, roles, and movies | 6 |
| `q04-directed.cypher` | relationship | List directors and movies | 4 |
| `q05-works-at.cypher` | relationship property | List employment and department | 3 |
| `q06-knows.cypher` | relationship | List directed acquaintance links | 4 |
| `q07-multi-hop.cypher` | two-hop pattern | Traverse two KNOWS edges from Keanu | 2 |
| `q08-optional-match.cypher` | OPTIONAL MATCH | Keep people without an acting edge | 9 |
| `q09-sort-limit.cypher` | ORDER BY, LIMIT | Return the four latest births | 4 |
| `q10-count-people.cypher` | count | Count Person vertices | 1 |
| `q11-birth-aggregates.cypher` | min, max, avg | Summarise birth years | 1 |
| `q12-company-department.cypher` | implicit GROUP BY | Count employees by company and department | 2 |
| `q13-collect-actors.cypher` | collect | Build an actor list per movie | 2 |
| `q14-with-aggregation.cypher` | WITH | Filter on an aggregated count | 2 |
| `q15-unwind.cypher` | UNWIND | Expand a list of years into movie matches | 2 |
| `q16-pattern-predicate.cypher` | pattern predicate | Find people who know someone | 3 |
| `q17-case.cypher` | CASE | Classify people into birth cohorts | 6 |
| `q18-string-functions.cypher` | toUpper, substring | Transform names | 6 |
| `q19-list-functions.cypher` | collect, size, head, last | Summarise each actor's films | 3 |
| `q20-graph-functions.cypher` | labels, type, keys | Inspect graph element metadata | 5 |
| `q21-company-headcount.cypher` | collect, count | List staff and headcount per company | 1 |
| `q22-graph-overview.cypher` | full pattern | Return all 17 edges and their endpoints for visualisation | 17 |
| `q23-variable-length.cypher` | variable-length path | Reach people within one or two KNOWS hops | 4 |

A parameterised query is also executed with the `params` object:

```json
{
  "language": "cypher",
  "command": "MATCH (p:Person) WHERE p.name = $name AND p.born >= $minBorn RETURN p.name AS name, p.born AS born",
  "params": { "name": "Keanu Reeves", "minBorn": 1960 }
}
```

The result is stored in `docs/evidence/arcadedb/parameterized.json`.

## Selected results

The acting query returns three actors for each of the two films:

| Actor | Role | Movie |
| --- | --- | --- |
| Carrie-Anne Moss | Trinity | The Matrix |
| Keanu Reeves | Neo | The Matrix |
| Laurence Fishburne | Morpheus | The Matrix |
| Carrie-Anne Moss | Trinity | The Matrix Reloaded |
| Keanu Reeves | Neo | The Matrix Reloaded |
| Laurence Fishburne | Morpheus | The Matrix Reloaded |

The employment query shows that the edge, not the person, carries the
department property:

| Person | Company | Department |
| --- | --- | --- |
| Joel Silver | Warner Bros. | Production |
| Lana Wachowski | Warner Bros. | Directing |
| Lilly Wachowski | Warner Bros. | Directing |

The two-hop traversal from Keanu reaches Laurence through Carrie and reaches
Lilly through Lana:

| Start | Middle | End |
| --- | --- | --- |
| Keanu Reeves | Carrie-Anne Moss | Laurence Fishburne |
| Keanu Reeves | Lana Wachowski | Lilly Wachowski |

The variable-length query returns the same graph at one and two hops, with the
path length attached to each row:

| Reachable | Hops |
| --- | ---: |
| Carrie-Anne Moss | 1 |
| Lana Wachowski | 1 |
| Laurence Fishburne | 2 |
| Lilly Wachowski | 2 |

The `OPTIONAL MATCH` query returns nine rows. Three people have no `ACTED_IN`
edge and therefore have a null movie: Joel Silver, Lana Wachowski, and Lilly
Wachowski. This is the property graph equivalent of a left outer join.

The aggregation query returns the expected summary for the six people: earliest
birth 1952, latest birth 1967, and average birth year 1962.67.

## Data modification evidence

The tutorial also covers `MERGE`, `SET`, and `DELETE`. These statements are not
idempotent, so they are sent to `POST /api/v1/command/db-07` rather than the
read-only query endpoint. The script `scripts/arcadedb-mutations.mjs` performs a
temporary demonstration:

1. `MERGE` a `Person` named Grace Hopper and set `visits` to 1.
2. `MERGE` a `KNOWS` edge from Grace Hopper to Keanu Reeves.
3. `SET` the `visits` property to 2.
4. `DETACH DELETE` the temporary person and its edge.

The final count is six people, so the demonstration leaves the graph in its
original state. The complete request and response sequence is stored in
`docs/evidence/arcadedb/mutations.json`.

## Query observations

A property graph stores vertices and edges as records. An edge has a type, a
direction, and its own properties. The `WORKS_AT` example shows why this
matters: the department belongs to the employment relationship, not to the
person or the company alone.

Cypher expresses a traversal as an ASCII pattern. The query planner follows the
arrow direction unless the pattern omits it. `MATCH (p)-[:KNOWS]->(other)`
therefore returns outgoing links only, while `MATCH (p)-[:KNOWS]-(other)`
would treat the relationship as undirected.

Aggregation is implicit for non-aggregated expressions. `q12` groups by company
and department because both expressions appear in the `RETURN` list alongside
`count(p)`. The `WITH` clause in `q14` makes the aggregate available to a
subsequent `WHERE` filter.

The Studio graph view uses `q22-graph-overview.cypher`, which returns whole
vertices and edges rather than scalar columns. The table view is useful for
tabular answers, and the graph view is useful for structural inspection of the
same result. Because `q22` projects edges, it returns the nine vertices that
participate in at least one relationship. Village Roadshow Pictures has no
relationships in this dataset, so it is counted in the schema view but does not
appear in the edge projection. This is a deliberate example of an orphan vertex
and a reminder that schema counts and traversal results answer different
questions.

## Reproduction

From the repository root:

```bash
./deploy.sh
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-evidence.mjs
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-mutations.mjs
```

The complete evidence is written under `docs/evidence/arcadedb`. The Studio is
available at `http://localhost:2480/`.
