MATCH (a:Person {name: 'Keanu Reeves'})-[:KNOWS]->(b:Person)-[:KNOWS]->(c:Person)
RETURN a.name AS start, b.name AS middle, c.name AS end
ORDER BY end
