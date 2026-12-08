MATCH (p:Person)
WHERE p.born > 1963
RETURN p.name AS name, p.born AS born
ORDER BY p.born DESC, p.name
