"""Sidebar panel ("Thermostats") registration."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components import panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .api import async_register_api
from .const import (
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_BASE_URL,
)

FRONTEND_DIR = Path(__file__).parent / "frontend"


async def async_setup_panel(hass: HomeAssistant) -> None:
    """Serve the panel script, register the API and add the sidebar entry.

    Called once per Home Assistant run from async_setup: static paths and HTTP
    views cannot be unregistered, so they must not be registered twice.
    """
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_BASE_URL, str(FRONTEND_DIR), cache_headers=False)]
    )
    async_register_api(hass)

    # Cache-bust the module URL with a hash of the script, so browsers load a
    # new panel version right after an update and restart.
    script = FRONTEND_DIR / f"{PANEL_ELEMENT}.js"
    version = hashlib.sha1(await hass.async_add_executor_job(script.read_bytes)).hexdigest()[:10]

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_ELEMENT,
        frontend_url_path=PANEL_URL_PATH,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        module_url=f"{STATIC_BASE_URL}/{PANEL_ELEMENT}.js?v={version}",
        require_admin=True,
    )
