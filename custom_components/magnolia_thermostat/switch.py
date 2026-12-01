"""Override switch: lets a thermostat be controlled by hand instead of by its schedule."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import (
    async_dispatcher_connect,
    async_dispatcher_send,
)
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN, signal_settings, signal_state
from .data import MagnoliaThermostatConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: MagnoliaThermostatConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Override switch for a thermostat."""
    async_add_entities([OverrideSwitch(entry)])


class OverrideSwitch(SwitchEntity):
    """On: the thermostat is controlled by hand. Off: it follows its schedule."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_translation_key = "override"

    def __init__(self, entry: MagnoliaThermostatConfigEntry) -> None:
        self._entry = entry
        self._attr_unique_id = f"{entry.entry_id}_override"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry.entry_id)})

    async def async_added_to_hass(self) -> None:
        """Follow the climate entity, which restores the value after a restart."""
        await super().async_added_to_hass()
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, signal_state(self._entry.entry_id), self.async_write_ha_state
            )
        )

    @property
    def is_on(self) -> bool:
        return self._entry.runtime_data.override

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._async_set(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._async_set(False)

    async def _async_set(self, value: bool) -> None:
        self._entry.runtime_data.override = value
        self.async_write_ha_state()
        # The thermostat re-evaluates: back on schedule at once when turned off.
        async_dispatcher_send(self.hass, signal_settings(self._entry.entry_id))
