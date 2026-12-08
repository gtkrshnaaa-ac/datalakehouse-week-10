MATCH (p:Person)-[r:WORKS_AT]->(c:Company)
RETURN c.name AS company, r.department AS department, count(p) AS employees
ORDER BY company, employees DESC
