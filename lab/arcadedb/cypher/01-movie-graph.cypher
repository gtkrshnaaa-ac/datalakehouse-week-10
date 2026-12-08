// People
CREATE (keanu:Person {name: 'Keanu Reeves', born: 1964, city: 'Beirut'});
CREATE (carrie:Person {name: 'Carrie-Anne Moss', born: 1967, city: 'Burnaby'});
CREATE (laurence:Person {name: 'Laurence Fishburne', born: 1961, city: 'Augusta'});
CREATE (lana:Person {name: 'Lana Wachowski', born: 1965, city: 'Chicago'});
CREATE (lilly:Person {name: 'Lilly Wachowski', born: 1967, city: 'Chicago'});
CREATE (joel:Person {name: 'Joel Silver', born: 1952, city: 'South Orange'});

// Movies
CREATE (matrix:Movie {title: 'The Matrix', released: 1999, budget: 63000000});
CREATE (reloaded:Movie {title: 'The Matrix Reloaded', released: 2003, budget: 150000000});

// Companies
CREATE (warner:Company {name: 'Warner Bros.', founded: 1923, country: 'United States'});
CREATE (roadshow:Company {name: 'Village Roadshow Pictures', founded: 1986, country: 'Australia'});

// ACTED_IN
MATCH (keanu:Person {name: 'Keanu Reeves'}), (matrix:Movie {title: 'The Matrix'})
CREATE (keanu)-[:ACTED_IN {role: 'Neo'}]->(matrix);
MATCH (carrie:Person {name: 'Carrie-Anne Moss'}), (matrix:Movie {title: 'The Matrix'})
CREATE (carrie)-[:ACTED_IN {role: 'Trinity'}]->(matrix);
MATCH (laurence:Person {name: 'Laurence Fishburne'}), (matrix:Movie {title: 'The Matrix'})
CREATE (laurence)-[:ACTED_IN {role: 'Morpheus'}]->(matrix);
MATCH (keanu:Person {name: 'Keanu Reeves'}), (reloaded:Movie {title: 'The Matrix Reloaded'})
CREATE (keanu)-[:ACTED_IN {role: 'Neo'}]->(reloaded);
MATCH (carrie:Person {name: 'Carrie-Anne Moss'}), (reloaded:Movie {title: 'The Matrix Reloaded'})
CREATE (carrie)-[:ACTED_IN {role: 'Trinity'}]->(reloaded);
MATCH (laurence:Person {name: 'Laurence Fishburne'}), (reloaded:Movie {title: 'The Matrix Reloaded'})
CREATE (laurence)-[:ACTED_IN {role: 'Morpheus'}]->(reloaded);

// DIRECTED
MATCH (lana:Person {name: 'Lana Wachowski'}), (matrix:Movie {title: 'The Matrix'})
CREATE (lana)-[:DIRECTED]->(matrix);
MATCH (lilly:Person {name: 'Lilly Wachowski'}), (matrix:Movie {title: 'The Matrix'})
CREATE (lilly)-[:DIRECTED]->(matrix);
MATCH (lana:Person {name: 'Lana Wachowski'}), (reloaded:Movie {title: 'The Matrix Reloaded'})
CREATE (lana)-[:DIRECTED]->(reloaded);
MATCH (lilly:Person {name: 'Lilly Wachowski'}), (reloaded:Movie {title: 'The Matrix Reloaded'})
CREATE (lilly)-[:DIRECTED]->(reloaded);

// WORKS_AT
MATCH (lana:Person {name: 'Lana Wachowski'}), (warner:Company {name: 'Warner Bros.'})
CREATE (lana)-[:WORKS_AT {department: 'Directing'}]->(warner);
MATCH (lilly:Person {name: 'Lilly Wachowski'}), (warner:Company {name: 'Warner Bros.'})
CREATE (lilly)-[:WORKS_AT {department: 'Directing'}]->(warner);
MATCH (joel:Person {name: 'Joel Silver'}), (warner:Company {name: 'Warner Bros.'})
CREATE (joel)-[:WORKS_AT {department: 'Production'}]->(warner);

// KNOWS
MATCH (keanu:Person {name: 'Keanu Reeves'}), (carrie:Person {name: 'Carrie-Anne Moss'})
CREATE (keanu)-[:KNOWS {since: 1999}]->(carrie);
MATCH (carrie:Person {name: 'Carrie-Anne Moss'}), (laurence:Person {name: 'Laurence Fishburne'})
CREATE (carrie)-[:KNOWS {since: 1999}]->(laurence);
MATCH (lana:Person {name: 'Lana Wachowski'}), (lilly:Person {name: 'Lilly Wachowski'})
CREATE (lana)-[:KNOWS {since: 1967}]->(lilly);
MATCH (keanu:Person {name: 'Keanu Reeves'}), (lana:Person {name: 'Lana Wachowski'})
CREATE (keanu)-[:KNOWS {since: 1999}]->(lana);
