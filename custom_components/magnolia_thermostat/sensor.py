"""Sensors that show the heating circuit's measurements on the thermostat's device."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import (
    ATTR_UNIT_OF_MEASUREMENT,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
    Platform,
)
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_track_state_change_event

from .const import (
    ATTR_SOURCE_ENTITY,
    CONF_CURRENT,
    CONF_ENERGY_MONTH,
    CONF_ENERGY_TODAY,
    CONF_POWER,
    CONF_VOLTAGE,
    DOMAIN,
)
from .data import MagnoliaThermostatConfigEntry


@dataclass(frozen=True, kw_only=True)
class MeasurementDescription(SensorEntityDescription):
    """Describes a sensor that shows one optional measurement input."""

    option: str


MEASUREMENTS: tuple[MeasurementDescription, ...] = (
    MeasurementDescription(
        key="power",
        translation_key="power",
        option=CONF_POWER,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    MeasurementDescription(
        key="current",
        translation_key="current",
        option=CONF_CURRENT,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    MeasurementDescription(
        key="voltage",
        translation_key="voltage",
        option=CONF_VOLTAGE,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    # No state class on the energy sensors: the source already records the
    # long-term statistics, so a copy would show up twice in the Energy dashboard.
    MeasurementDescription(
        key="energy_month",
        translation_key="energy_month",
        option=CONF_ENERGY_MONTH,
        device_class=SensorDeviceClass.ENERGY,
    ),
    MeasurementDescription(
        key="energy_today",
        translation_key="energy_today",
        option=CONF_ENERGY_TODAY,
        device_class=SensorDeviceClass.ENERGY,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: MagnoliaThermostatConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add a sensor for each measurement input that is configured."""
    configured = [d for d in MEASUREMENTS if entry.options.get(d.option)]

    # Remove the sensors of inputs that were cleared, so they don't linger
    # on the device as "unavailable".
    ent_reg = er.async_get(hass)
    for description in MEASUREMENTS:
        if description in configured:
            continue
        unique_id = f"{entry.entry_id}_{description.key}"
        if entity_id := ent_reg.async_get_entity_id(Platform.SENSOR, DOMAIN, unique_id):
            ent_reg.async_remove(entity_id)

    async_add_entities(MeasurementSensor(entry, d) for d in configured)


class MeasurementSensor(SensorEntity):
    """Shows the value of one measurement input on the thermostat's device."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    entity_description: MeasurementDescription

    def __init__(
        self, entry: MagnoliaThermostatConfigEntry, description: MeasurementDescription
    ) -> None:
        self.entity_description = description
        self._source: str = entry.options[description.option]
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry.entry_id)})

    async def async_added_to_hass(self) -> None:
        """Follow the source entity."""
        await super().async_added_to_hass()
        # Start with the unit the source is registered with, in case it is
        # unavailable right now and its state carries no unit.
        if (reg := er.async_get(self.hass).async_get(self._source)) is not None:
            self._attr_native_unit_of_measurement = reg.unit_of_measurement
        self.async_on_remove(
            async_track_state_change_event(
                self.hass, [self._source], self._async_source_changed
            )
        )
        self._update_from_source()

    @callback
    def _async_source_changed(self, _event: Event[EventStateChangedData]) -> None:
        self._update_from_source()
        self.async_write_ha_state()

    @callback
    def _update_from_source(self) -> None:
        state = self.hass.states.get(self._source)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            self._attr_available = False
            self._attr_native_value = None
            return
        self._attr_available = True
        # Keep the source's unit (W or kW, Wh or kWh, ...) so values are not rescaled.
        if unit := state.attributes.get(ATTR_UNIT_OF_MEASUREMENT):
            self._attr_native_unit_of_measurement = unit
        try:
            self._attr_native_value = float(state.state)
        except ValueError:
            self._attr_available = False
            self._attr_native_value = None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Name the entity this sensor shows."""
        return {ATTR_SOURCE_ENTITY: self._source}
