# Comparative Analysis: RDF and Property Graphs

## Two graph models, one laboratory

The laboratory intentionally uses two graph models on the same kind of question:
how are entities connected? Apache Jena stores RDF triples. ArcadeDB stores a
property graph. Both support graph pattern matching, but they make different
choices about identity, schema, and the role of relationships.

## Structural comparison

| Dimension | RDF with TDB2 | Property graph with ArcadeDB |
| --- | --- | --- |
| Atomic unit | Subject, predicate, object triple | Vertex or edge record |
| Identity | Global IRI | Database-local record identifier |
| Relationship | A triple whose predicate is an IRI | A typed edge with a direction and properties |
| Edge properties | Reification, named graphs, or a companion resource | Native properties on the edge |
| Schema | Ontologies and vocabularies, usually permissive | Optional type and property declarations, enforceable |
| Literals | Datatype and language tag are part of the term | Property values have database types |
| Query language | SPARQL | OpenCypher |
| Graph pattern | Triple pattern with variables | ASCII-art node and relationship pattern |
| Aggregation | `GROUP BY`, `COUNT`, `HAVING` | Implicit grouping and `WITH` |
| Path traversal | Property paths in SPARQL 1.1 | Variable-length relationship patterns |
| Reasoning | OWL and RDFS inference are first-class concerns | Application-level or graph-algorithm concerns |
| Typical strength | Interoperability, metadata, knowledge integration | Local traversal, operational entity graphs |

## Identity and interoperability

An RDF resource is named by an IRI. The cheese dataset uses
`http://data.kasabi.com/dataset/cheese/halloumi`, which is globally unique in
principle and can be merged with another graph that uses the same IRI. This is
why RDF is effective for open data, catalogues, and knowledge graphs that cross
organisational boundaries.

An ArcadeDB vertex has a record identifier such as `#1:0`, which is local to the
database. Interoperability comes from business keys such as `name` or `title`,
not from the record identifier. This is closer to an application database: fast
local traversal, explicit types, and no requirement to publish globally unique
IRIs.

## Relationships

In RDF, the edge is a predicate. The statement:

```turtle
<.../halloumi> cheese:country <.../cyprus> .
```

is a first-class triple. Adding properties to that relationship requires
reification, a named graph, or a separate resource. The dataset does not need
edge properties for the cheese queries, so plain triples are sufficient.

In the property graph, the edge is a record:

```cypher
(p:Person)-[r:WORKS_AT {department: 'Directing'}]->(c:Company)
```

The department belongs to the employment relationship. This is the main reason
the movie graph uses a property graph: the query can filter and group by an edge
property without introducing a join table or a reified node.

## Query shape

A SPARQL query declares triple patterns and filters:

```sparql
SELECT ?cheese ?label WHERE {
  ?cheese a cheese:Cheese ;
          rdfs:label ?label .
  FILTER(lang(?label) = "en")
}
```

A Cypher query declares a graph pattern and a projection:

```cypher
MATCH (p:Person)-[r:ACTED_IN]->(m:Movie)
RETURN p.name AS actor, r.role AS role, m.title AS movie
```

Both languages are declarative. SPARQL reasons over sets of triples, while
Cypher reasons over paths and records. SPARQL property paths and Cypher
variable-length patterns overlap, but their syntax and optimisation models
differ.

## Schema and validation

The RDF dataset uses vocabularies such as `cheese:Cheese`, `rdfs:label`, and
`skos:prefLabel`. The graph is permissive: a new predicate can appear without a
schema migration. This flexibility is useful for heterogeneous data, but it
shifts validation to SHACL, application code, or data governance.

ArcadeDB allows the schema to remain flexible, but this laboratory declares
vertex types, edge types, and property types explicitly. The declarations allow
property indexes and make the storage layout predictable. The trade-off is that
a new property or type requires a schema change.

## Data quality observations

The RDF source contains visible imperfections: a trailing space in
`Almkäse `, duplicate labels for `Bra (cheese)`, and case variants of
`Vastedda della Valle del Belìce`. RDF has no built-in uniqueness constraint on
labels, so these duplicates survive unless a validation layer rejects them.

The property graph is cleaner because it was authored for the laboratory, but
it is not a production dataset. The `KNOWS` edges are illustrative. The
`Village Roadshow Pictures` vertex has no relationships, which creates an
orphan vertex and demonstrates the difference between a schema count and an
edge projection.

## Where each model fits

RDF is a strong fit for metadata catalogues, dataset discovery, provenance,
lineage, and cross-organisational knowledge graphs. A data lakehouse can use RDF
to describe tables, columns, owners, policies, and lineage while the data itself
stays in columnar files.

A property graph is a strong fit for operational entity graphs: customer 360,
fraud rings, recommendation paths, access graphs, and dependency analysis. The
edge properties and local traversal make it natural for queries that start from
one entity and expand outward.

The two models are complementary. A lakehouse may publish an RDF catalogue for
governance and maintain a property graph for operational relationships. The
important engineering decision is not which model is universally better, but
which questions the system must answer and which identity and schema guarantees
those questions require.

## Conclusion

The laboratory shows that both models can answer graph questions with concise
declarative queries. RDF provides global identity and interoperability at the
cost of more verbose relationship modelling. Property graphs provide native
edge properties and efficient local traversal at the cost of database-local
identity and more explicit schema management. The cheese dataset and the movie
graph are small, but the trade-offs are visible in every query.
