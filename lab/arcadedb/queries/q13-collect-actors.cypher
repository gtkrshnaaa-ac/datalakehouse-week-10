MATCH (p:Person)-[:ACTED_IN]->(m:Movie)
RETURN m.title AS movie, collect(p.name) AS actors
ORDER BY movie
