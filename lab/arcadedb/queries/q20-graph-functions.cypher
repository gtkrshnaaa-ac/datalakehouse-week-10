MATCH (p:Person)-[r:ACTED_IN]->(m:Movie)
RETURN p.name AS actor,
       labels(p) AS labels,
       type(r) AS relationship,
       keys(m) AS movieKeys
ORDER BY actor
LIMIT 5
