MATCH (p:Person)
WHERE (p)-[:KNOWS]->()
RETURN p.name AS person
ORDER BY person
