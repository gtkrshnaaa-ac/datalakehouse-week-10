# Apache Jena TDB2 RDF Workflow

## Objective

This part of the laboratory builds a persistent RDF database with Apache Jena
TDB2, loads the cheese dataset from the week 10 lecture notes, queries the graph
from the command line, and publishes the same dataset through Fuseki. The work
follows the lecture sequence while replacing local binary installation with a
reproducible Java 21 container.

## Dataset profile

The input file is `lab/jena/data/cheeses-0.1.ttl`, an unchanged copy of the
Turtle dataset used by the Apache Jena examples. The file is 315,148 bytes and
has SHA-256 `44cf69aa5193b0039001b2d842190dae43855505fe6347e45a3be9a6d50f1ec3`.
Its own `dcterms:license` statement identifies the data as CC BY-SA 3.0.

After loading, the default graph contains 7,744 triples. The graph has:

- 271 resources typed as `cheese:Cheese`
- 20 distinct country resources, 18 of which have an English label
- 2 certification schemes: PDO (192 cheeses) and PGI (39 cheeses)
- 22 language tags across cheese labels
- 4 declared milk source classes

The dataset also contains country, region, province, municipality, and NUTS
resources. This supporting graph is why the triple count is much larger than
the number of cheese resources.

## Storage and serving model

The lecture starts from a local Apache Jena binary distribution. The container
installs the same upstream Jena and Fuseki archives, so `tdb2.tdbloader`,
`tdb2.tdbquery`, and `fuseki-server` behave as documented. The difference is the
execution boundary: the tools run inside a Java 21 image instead of the host.

TDB2 stores the graph in a transactional, indexed B-tree layout under
`/data/tdb2`. Fuseki opens the same TDB2 directory and exposes it as the
`/CHEESE` dataset. TDB2 takes an exclusive process lock on the directory, so the
command line query tool and the Fuseki server cannot open the same database at
the same time.

The container entrypoint handles the first start in three steps:

```bash
tdb2.tdbloader --loc /data/tdb2 /lab/data/cheeses-0.1.ttl
date -u +"%Y-%m-%dT%H:%M:%SZ" > /data/.loaded
fuseki-server --loc /data/tdb2 /CHEESE
```

The loader produced the following summary:

```text
Finished: /lab/data/cheeses-0.1.ttl: 7,744 tuples in 0.52s (Avg: 14,892)
Time = 1.633 seconds : Triples = 7,744 : Rate = 4,742 /s
```

A marker file prevents a second load when the volume is reused. Removing the
`dlh10-jena-data` volume forces a clean rebuild.

## Command line query

The lecture baseline runs directly against TDB2:

```bash
docker compose stop jena
docker compose run --rm --no-deps --entrypoint tdb2.tdbquery jena \
  --loc /data/tdb2 'SELECT * { ?s ?p ?o } LIMIT 10'
docker compose start jena
```

The result starts with the Halloumi resource and shows the RDF statements that
connect a subject, a predicate, and an object:

```text
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://www.w3.org/1999/02/22-rdf-syntax-ns#type> | <http://data.kasabi.com/dataset/cheese/schema/Cheese> |
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://www.w3.org/2000/01/rdf-schema#label>    | "Halloumi"@el |
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://www.w3.org/2000/01/rdf-schema#label>    | "Halloumi"@en |
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://data.kasabi.com/dataset/cheese/schema/certification> | <http://data.kasabi.com/dataset/cheese/schema/PDO> |
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://data.kasabi.com/dataset/cheese/schema/country> | <http://data.kasabi.com/dataset/europe/cyprus> |
```

The complete output is stored in
`docs/evidence/jena/tdbquery-limit10.txt`. The Java runtime used for the
execution is recorded in `docs/evidence/jena/java-version.txt` and reports
Temurin 21.0.13.1.

## Fuseki endpoint

Fuseki listens on `http://localhost:3030/` and exposes the dataset at
`http://localhost:3030/CHEESE`. Read queries use the SPARQL Protocol endpoint:

```bash
curl -X POST 'http://localhost:3030/CHEESE/query' \
  -H 'Accept: application/sparql-results+json' \
  --data-urlencode 'query=SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }'
```

The response contains `"value": "7744"`. The dataset is also available through
the browser query editor described in `docs/evidence/screenshots.md`.

## SPARQL catalogue

All queries are stored in `lab/jena/queries`. The evidence exporter runs each
file against the HTTP endpoint and writes the complete result to
`docs/evidence/jena`.

| Query | Form | Purpose | Result |
| --- | --- | --- | --- |
| `q01-triple-preview.rq` | SELECT | Inspect the first ten triples | 10 rows |
| `q02-cheese-labels.rq` | SELECT | List English cheese labels in lexical order | 25 rows |
| `q03-cheese-count.rq` | SELECT | Count `cheese:Cheese` resources | 271 |
| `q04-country-counts.rq` | SELECT | Count labelled cheeses per country | 18 rows |
| `q05-certification-counts.rq` | SELECT | Count PDO and PGI cheeses | PDO 192, PGI 39 |
| `q06-label-languages.rq` | SELECT | Count labels per language tag | 22 rows |
| `q07-halloumi.rq` | SELECT | List every statement about Halloumi | 8 rows |
| `q08-cyprus-cheeses.rq` | SELECT | Cypriot cheeses with optional certification | 1 row |
| `q09-milk-sources.rq` | SELECT | Count cheeses per milk source | 4 rows |
| `q10-region-counts.rq` | SELECT | Ten regions with the most cheeses | 10 rows |
| `q11-optional-country.rq` | SELECT | Use OPTIONAL and COALESCE for missing countries | 15 rows |
| `q12-construct-cyprus.rq` | CONSTRUCT | Build a Cypriot cheese subgraph | 1,663 bytes Turtle |
| `q13-ask-halloumi.rq` | ASK | Test whether Halloumi exists | true |
| `q14-pdo-sheep-milk.rq` | SELECT | PDO cheeses made from sheep milk | 15 rows |
| `q15-large-countries.rq` | SELECT | Countries with at least ten cheeses | 5 rows |

## Selected results

The country distribution is dominated by France, Spain, and Greece. This is a
property of the source dataset, not a conclusion about European cheese
production in general. The table contains the 18 country resources that have an
English label. Two additional country resources are referenced by cheeses but
have no English label, which is why the graph has 20 distinct country objects
and this table has 18 rows.

| Country | Cheeses |
| --- | ---: |
| France | 51 |
| Spain | 28 |
| Greece | 21 |
| United Kingdom | 15 |
| Portugal | 12 |
| Germany | 8 |
| Austria | 6 |
| Netherlands | 6 |
| Slovakia | 6 |
| Poland | 5 |
| Denmark | 4 |
| Slovenia | 4 |
| Czech Republic | 3 |
| Belgium | 2 |
| Lithuania | 2 |
| Cyprus | 1 |
| Ireland | 1 |
| Sweden | 1 |

The language distribution shows that the English label is the most complete
access path for this dataset. Some resources have labels in several languages,
and a small number have no English label.

| Language | Labels |
| --- | ---: |
| en | 310 |
| it | 111 |
| fr | 78 |
| es | 51 |
| de | 36 |
| ca | 30 |
| el | 23 |
| nl | 19 |
| pt | 16 |
| pl | 10 |
| Other | 47 |

Milk source counts are not mutually exclusive because a cheese can declare more
than one source. The mixed-milk class therefore overlaps with the single-source
classes.

| Milk source | Cheeses |
| --- | ---: |
| CowMilk | 63 |
| SheepMilk | 25 |
| GoatMilk | 16 |
| MixedMilk | 14 |

The Halloumi resource is a useful minimal example of an RDF description. It has
a type, two language-tagged labels, a PDO certification, a country link, and
SKOS labelling properties. The `q07` result lists all eight statements.

## Query observations

RDF represents information as subject-predicate-object triples. A resource is
identified by an IRI, so the country link is a first-class edge rather than a
foreign key stored inside a row. Literals can carry a language tag, which is
why `"Halloumi"@el` and `"Halloumi"@en` are distinct values.

SPARQL matches graph patterns. The `OPTIONAL` block in `q11` keeps cheeses that
have no country statement and assigns a fallback label with `COALESCE`. The
`CONSTRUCT` query in `q12` returns RDF rather than a table, which is the main
difference between selecting bindings and materialising a new graph.

The dataset has visible quality issues. `q02` returns `Almkäse ` with a trailing
space, and `q14` returns two resources with the label `Bra (cheese)` plus two
case variants of `Vastedda della Valle del Belìce`. These duplicates are not
caused by the query engine. They are properties of the source graph and are
worth preserving as evidence rather than silently cleaning.

## Reproduction

From the repository root:

```bash
./deploy.sh
docker compose --profile tools run --rm --no-deps tools node scripts/jena-evidence.mjs
./scripts/jena-cli-evidence.sh
```

The evidence files are written under `docs/evidence/jena`. The Fuseki user
interface is available at `http://localhost:3030/`.
