# The Lectern — AI Presentation Coach
# Single static file served by nginx. No build step, no runtime deps.
FROM nginx:alpine

# Serve the app at the web root; nginx serves index.html on / by default.
COPY index.html /usr/share/nginx/html/index.html

EXPOSE 80

# Lightweight container healthcheck.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://localhost/ >/dev/null 2>&1 || exit 1
