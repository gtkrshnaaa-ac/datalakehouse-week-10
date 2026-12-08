MATCH (p:Person)-[r:KNOWS]->(other:Person)
RETURN p.name AS person, other.name AS acquaintance, r.since AS since
ORDER BY person, acquaintance
