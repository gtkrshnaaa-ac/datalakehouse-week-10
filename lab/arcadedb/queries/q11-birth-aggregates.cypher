MATCH (p:Person)
RETURN count(p) AS total,
       min(p.born) AS earliestBirth,
       max(p.born) AS latestBirth,
       avg(p.born) AS averageBirth
