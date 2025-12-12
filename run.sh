#!/bin/bash
cd /home/runner/workspace
export NODE_ENV=production
export PORT=5000
exec node dist/index.cjs
