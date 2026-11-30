"""Vercel serverless entrypoint. Exposes the FastAPI ASGI app for @vercel/python.

Vercel bundles this file and the modules it imports. `static/**` is included via
vercel.json so StaticFiles can serve the frontend and the landing page.
"""
import os
import sys

# Make the project-root modules (server, access, providers, storage, push) importable.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from server import app, initialize  # noqa: E402

# Lifespan startup may not run under the serverless adapter, so seed/migrate the
# database once per cold start. initialize() is idempotent.
try:
    initialize()
except Exception:  # pragma: no cover - never block a cold start on seed errors
    pass

# `app` is the ASGI application Vercel serves.
