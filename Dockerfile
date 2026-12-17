# Node 26 (LTS), pinned to one release and to the digest of its image, so that
# a rebuild gets the same image. To update, change both together: the tag and
# the digest the registry gives for that tag.
FROM node:26.15.0-alpine3.25@sha256:df75aada7d777a1df91caffb68473c444bd6c9704280d878e6d66b4f638a58d3

RUN apk add --no-cache git

WORKDIR /app

# Clone once at build time so git history/remote metadata is available at runtime
RUN git clone https://github.com/jaameypr/aethera-home .

EXPOSE 3000

# At runtime: hard-reset to latest on current branch, install, build, serve
CMD sh -c ' \
  echo "→ Fetching latest..." && \
  git fetch origin && \
  git reset --hard "origin/$(git rev-parse --abbrev-ref HEAD)" && \
  echo "→ Installing dependencies..." && \
  npm ci && \
  echo "→ Building..." && \
  npm run build && \
  echo "→ Starting..." && \
  exec npm start \
'
