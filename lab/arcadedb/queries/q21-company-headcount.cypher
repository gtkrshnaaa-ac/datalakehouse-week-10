MATCH (p:Person)-[r:WORKS_AT]->(c:Company)
RETURN c.name AS company, collect(p.name) AS staff, count(p) AS headcount
ORDER BY company
