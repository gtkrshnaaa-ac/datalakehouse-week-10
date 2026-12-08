MATCH (p:Person)
RETURN p.name AS name, p.born AS born
ORDER BY p.born DESC, p.name ASC
LIMIT 4
