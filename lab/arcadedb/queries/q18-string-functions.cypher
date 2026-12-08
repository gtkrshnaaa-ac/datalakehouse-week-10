MATCH (p:Person)
RETURN p.name AS name,
       toUpper(p.name) AS upperName,
       substring(p.name, 0, 3) AS initials
ORDER BY name
