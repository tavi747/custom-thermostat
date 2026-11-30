"""Configuration numbers for a thermostat's hysteresis parameters."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberEntityDescription,
    NumberMode,
)
from homeassistant.const import EntityCategory, UnitOfTemperature, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    CONF_DEVIATION,
    CONF_WINDOW_GRACE,
    DEFAULT_DEVIATION,
    DEFAULT_WINDOW_GRACE,
    DOMAIN,
    MAX_DEVIATION,
    MAX_WINDOW_GRACE,
    MIN_DEVIATION,
    MIN_WINDOW_GRACE,
    signal_settings,
)
from .data import MagnoliaThermostatConfigEntry


@dataclass(frozen=True, kw_only=True)
class ParameterDescription(NumberEntityDescription):
    """Describes a number stored in the entry's options."""

    default: float
    as_int: bool = False


PARAMETERS: tuple[ParameterDescription, ...] = (
    ParameterDescription(
        key=CONF_DEVIATION,
        translation_key="deviation",
        native_min_value=MIN_DEVIATION,
        native_max_value=MAX_DEVIATION,
        native_step=0.1,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        default=DEFAULT_DEVIATION,
    ),
    ParameterDescription(
        key=CONF_WINDOW_GRACE,
        translation_key="window_grace",
        native_min_value=MIN_WINDOW_GRACE,
        native_max_value=MAX_WINDOW_GRACE,
        native_step=1,
        native_unit_of_measurement=UnitOfTime.SECONDS,
        device_class=NumberDeviceClass.DURATION,
        default=DEFAULT_WINDOW_GRACE,
        as_int=True,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: MagnoliaThermostatConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the parameter numbers for a thermostat."""
    async_add_entities(ParameterNumber(entry, description) for description in PARAMETERS)


class ParameterNumber(NumberEntity):
    """A thermostat parameter; changing it applies immediately, without a reload."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_entity_category = EntityCategory.CONFIG
    _attr_mode = NumberMode.BOX

    entity_description: ParameterDescription

    def __init__(
        self, entry: MagnoliaThermostatConfigEntry, description: ParameterDescription
    ) -> None:
        self._entry = entry
        self.entity_description = description
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry.entry_id)})

    async def async_added_to_hass(self) -> None:
        """Follow changes made elsewhere (panel, options dialog)."""
        await super().async_added_to_hass()
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass,
                signal_settings(self._entry.entry_id),
                self.async_write_ha_state,
            )
        )

    @property
    def native_value(self) -> float:
        """Return the value stored in the entry's options."""
        description = self.entity_description
        return self._entry.options.get(description.key, description.default)

    async def async_set_native_value(self, value: float) -> None:
        """Store the new value; the thermostat picks it up immediately."""
        if self.entity_description.as_int:
            value = int(round(value))
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={**self._entry.options, self.entity_description.key: value},
        )
