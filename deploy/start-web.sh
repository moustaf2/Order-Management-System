#!/bin/sh
# Caddy only accepts a hashed password, so hash it each time the server starts.
set -eu
ADMIN_PASSWORD_HASH=$(printf '%s\n' "$ADMIN_PASSWORD" | caddy hash-password)
export ADMIN_PASSWORD_HASH
unset ADMIN_PASSWORD
exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
