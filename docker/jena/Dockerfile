FROM eclipse-temurin:21-jre

ARG JENA_VERSION=6.3.0
ARG JENA_SHA512=828ac4bc3b377eacbadd888de5558039688a28eb5357fc741c2eb833582447f53455f75857bd1c832114c9d58beb671d581bad84ea5f0f31d3aff74fe805f0ce

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 10001 jena \
    && useradd --uid 10001 --gid 10001 --create-home --shell /usr/sbin/nologin jena

RUN curl -fsSL "https://archive.apache.org/dist/jena/binaries/apache-jena-${JENA_VERSION}.tar.gz" \
        -o /tmp/apache-jena.tar.gz \
    && echo "${JENA_SHA512}  /tmp/apache-jena.tar.gz" | sha512sum -c - \
    && mkdir -p /opt/jena \
    && tar -xzf /tmp/apache-jena.tar.gz -C /opt/jena --strip-components=1 \
    && rm -f /tmp/apache-jena.tar.gz \
    && mkdir -p /data \
    && chown -R jena:jena /opt/jena /data

COPY --chown=jena:jena entrypoint.sh /opt/jena/bin/lab-entrypoint.sh
RUN chmod 0755 /opt/jena/bin/lab-entrypoint.sh

ENV PATH="/opt/jena/bin:${PATH}" \
    JENA_DATA_DIR=/data \
    JENA_DATASET=/CHEESE

USER jena
WORKDIR /opt/jena

EXPOSE 3030

ENTRYPOINT ["/opt/jena/bin/lab-entrypoint.sh"]
