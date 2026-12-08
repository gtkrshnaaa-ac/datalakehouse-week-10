FROM mcr.microsoft.com/playwright:v1.65.2-noble

RUN mkdir -p /workspace \
    && cd /workspace \
    && npm init -y >/dev/null \
    && npm install --ignore-scripts --no-audit --no-fund playwright@1.65.2

WORKDIR /workspace
