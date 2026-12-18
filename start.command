#!/bin/bash
set -e
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
BIN=/Applications/Postgres.app/Contents/Versions/latest/bin
if [ ! -x "$BIN/initdb" ]; then BIN=/Applications/Postgres.app/Contents/Versions/18/bin; fi
if [ ! -x "$BIN/initdb" ]; then echo "Установите Postgres.app или используйте Docker по инструкции README."; exit 1; fi
export PATH="$BIN:$PATH"
export NEXT_TELEMETRY_DISABLED=1
if [ ! -f node_modules/next/package.json ] || [ ! -f node_modules/pg/package.json ] || [ ! -f node_modules/express/package.json ]; then npm install; fi
umask 077
mkdir -p .database
if [ ! -d .database/data ]; then
  node -p "require('node:crypto').randomBytes(24).toString('hex')" > .database/password
  initdb -D .database/data -U forma --pwfile=.database/password -A scram-sha-256 --locale=C -E UTF8
fi
export DATABASE_URL="postgresql://forma:$(cat .database/password)@127.0.0.1:55433/postgres"
if ! pg_ctl -D .database/data status >/dev/null; then
  pg_ctl -D .database/data -l "$PWD/.database/server.log" -o "-h 127.0.0.1 -p 55433 -c unix_socket_directories=''" -w start
  trap 'pg_ctl -D .database/data -m fast -w stop' EXIT
fi
npm run build
npm start
