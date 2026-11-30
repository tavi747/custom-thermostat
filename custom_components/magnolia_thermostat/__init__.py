"""Magnolia Thermostat: a virtual thermostat that drives a real heating relay."""

from __future__ import annotations

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType

from .const import CONF_AREA, DOMAIN, signal_settings
from .data import MagnoliaThermostatConfigEntry, ThermostatRuntime, entity_options
from .panel import async_setup_panel

PLATFORMS: list[Platform] = [
    Platform.CLIMATE,
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SENSOR,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the sidebar panel and its API once per Home Assistant run."""
    await async_setup_panel(hass)
    return True


async def async_setup_entry(
    hass: HomeAssistant, entry: MagnoliaThermostatConfigEntry
) -> bool:
    """Set up a thermostat from a config entry."""
    entry.runtime_data = ThermostatRuntime(entity_options=entity_options(entry.options))

    device_registry = dr.async_get(hass)
    identifiers = {(DOMAIN, entry.entry_id)}
    is_new_device = device_registry.async_get_device(identifiers=identifiers) is None

    device = device_registry.async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers=identifiers,
        name=entry.title,
        manufacturer="Magnolia Thermostat",
        model="Virtual thermostat",
    )

    # Place the device in the chosen area only when it is first created, so a
    # later change made in the UI is never overwritten on restart.
    if is_new_device and (area_id := entry.data.get(CONF_AREA)):
        device_registry.async_update_device(device.id, area_id=area_id)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_entry_updated))
    return True


async def async_unload_entry(
    hass: HomeAssistant, entry: MagnoliaThermostatConfigEntry
) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def _async_entry_updated(
    hass: HomeAssistant, entry: MagnoliaThermostatConfigEntry
) -> None:
    """Reload when an input entity changed; otherwise apply parameters live."""
    if entity_options(entry.options) != entry.runtime_data.entity_options:
        await hass.config_entries.async_reload(entry.entry_id)
        return
    async_dispatcher_send(hass, signal_settings(entry.entry_id))
