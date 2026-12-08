UNWIND [1999, 2003] AS year
MATCH (m:Movie {released: year})
RETURN year, m.title AS movie
ORDER BY year, movie
