"""Runtime data shared by a thermostat's entities."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry

from .const import ENTITY_KEYS


@dataclass
class ThermostatRuntime:
    """State shared between the climate entity and its companion entities."""

    # Snapshot of the input entities the entry was loaded with.
    entity_options: dict[str, Any]
    # Hysteresis memory, owned by the climate entity.
    heat_demand: bool = False


MagnoliaThermostatConfigEntry = ConfigEntry[ThermostatRuntime]


def entity_options(options: dict[str, Any]) -> dict[str, Any]:
    """Return only the options that name input entities."""
    return {key: options.get(key) for key in ENTITY_KEYS}
