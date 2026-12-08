# Jena CLI environment

The following commands were executed inside the `dlh10-jena` container while
Fuseki was stopped, because TDB2 takes an exclusive process lock on the
database directory.

```bash
java -version
tdb2.tdbquery --loc /data/tdb2 'SELECT * { ?s ?p ?o } LIMIT 10'
```

The raw outputs are stored in `java-version.txt` and `tdbquery-limit10.txt`.
