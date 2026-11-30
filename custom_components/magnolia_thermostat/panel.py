"""Sidebar panel ("Thermostats") and dashboard card registration."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components import panel_custom
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .api import async_register_api
from .const import (
    CARD_ELEMENT,
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_BASE_URL,
)

FRONTEND_DIR = Path(__file__).parent / "frontend"


async def async_setup_panel(hass: HomeAssistant) -> None:
    """Serve the frontend scripts, register the API, the sidebar entry and the card.

    Called once per Home Assistant run from async_setup: static paths and HTTP
    views cannot be unregistered, so they must not be registered twice.
    """
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_BASE_URL, str(FRONTEND_DIR), cache_headers=False)]
    )
    async_register_api(hass)

    # Cache-bust the module URLs with a hash of each script, so browsers load a
    # new version right after an update and restart.
    version = await _async_script_hash(hass, PANEL_ELEMENT)

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_ELEMENT,
        frontend_url_path=PANEL_URL_PATH,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        module_url=f"{STATIC_BASE_URL}/{PANEL_ELEMENT}.js?v={version}",
        require_admin=True,
    )

    # The dashboard card (custom:magnolia-thermostat-card) is loaded on every
    # frontend page, so it needs no manual Lovelace resource.
    card_version = await _async_script_hash(hass, CARD_ELEMENT)
    add_extra_js_url(hass, f"{STATIC_BASE_URL}/{CARD_ELEMENT}.js?v={card_version}")


async def _async_script_hash(hass: HomeAssistant, element: str) -> str:
    """Return a short hash of a frontend script, used to bust browser caches."""
    script = FRONTEND_DIR / f"{element}.js"
    content = await hass.async_add_executor_job(script.read_bytes)
    return hashlib.sha1(content).hexdigest()[:10]
