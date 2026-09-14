#!/bin/sh
set -e

chown -R app:app /app/app/storage/chroma_db

exec gosu app "$@"