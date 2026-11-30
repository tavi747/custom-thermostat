"""Runtime data shared by a thermostat's entities."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import CONF_ENTRY_TYPE, DOMAIN, ENTITY_KEYS, ENTRY_TYPE_HUB


@dataclass
class ThermostatRuntime:
    """State shared between the climate entity and its companion entities."""

    # Snapshot of the input entities the entry was loaded with.
    entity_options: dict[str, Any]
    # Hysteresis memory, owned by the climate entity.
    heat_demand: bool = False


MagnoliaThermostatConfigEntry = ConfigEntry[ThermostatRuntime]


def is_hub(entry: ConfigEntry) -> bool:
    """Return True for the hub entry, which keeps the sidebar panel loaded."""
    return entry.data.get(CONF_ENTRY_TYPE) == ENTRY_TYPE_HUB


def thermostat_entries(hass: HomeAssistant) -> list[ConfigEntry]:
    """Return this integration's thermostat entries, without the hub."""
    return [
        entry for entry in hass.config_entries.async_entries(DOMAIN) if not is_hub(entry)
    ]


def entity_options(options: dict[str, Any]) -> dict[str, Any]:
    """Return only the options that name input entities."""
    return {key: options.get(key) for key in ENTITY_KEYS}
