"""Streamlit entry point.

`streamlit run app.py` starts Streamlit with two extra routes:
  /terminal/       the Markets Terminal web interface (frontend/dist)
  /terminal/api/   the Markets Terminal data API (terminal/)
The Streamlit page (terminal_page.py) displays the terminal full screen.
"""
from contextlib import asynccontextmanager
from pathlib import Path

import streamlit as st
from starlette.routing import Mount
from starlette.staticfiles import StaticFiles

from terminal import main as api

DIST = Path(__file__).parent / "frontend" / "dist"
PREFIX = "/terminal/api"


async def api_proxy(scope, receive, send):
    """Forward /terminal/api/... to the terminal API (served under /api/...)."""
    path = scope["path"]
    rest = path[path.find(PREFIX) + len(PREFIX):] or "/"
    sub = dict(scope, path="/api" + rest, raw_path=("/api" + rest).encode(), root_path="")
    await api.app(sub, receive, send)


@asynccontextmanager
async def lifespan(_app):
    async with api.lifespan(api.app):
        yield


app = st.App(
    "terminal_page.py",
    routes=[Mount(PREFIX, app=api_proxy), Mount("/terminal", app=StaticFiles(directory=DIST, html=True))],
    lifespan=lifespan,
)
