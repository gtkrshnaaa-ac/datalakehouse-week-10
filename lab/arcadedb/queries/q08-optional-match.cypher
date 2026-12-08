MATCH (p:Person)
OPTIONAL MATCH (p)-[:ACTED_IN]->(m:Movie)
RETURN p.name AS person, m.title AS movie
ORDER BY person, movie
