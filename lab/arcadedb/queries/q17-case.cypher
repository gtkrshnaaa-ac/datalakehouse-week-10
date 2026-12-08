MATCH (p:Person)
RETURN p.name AS name,
       CASE
         WHEN p.born < 1963 THEN 'born before 1963'
         WHEN p.born <= 1965 THEN 'born 1963-1965'
         ELSE 'born after 1965'
       END AS cohort
ORDER BY name
