MATCH p = (a:Person {name: 'Keanu Reeves'})-[:KNOWS*1..2]->(b:Person)
RETURN b.name AS reachable, length(p) AS hops
ORDER BY hops, reachable
