"""Climate entity for the Magnolia Thermostat integration.

The control logic mirrors the "Underfloor heating thermostat with window and
hysteresis" blueprint:

* Heat demand uses hysteresis: it turns on at or below (target - deviation),
  turns off at or above (target + deviation), and in between keeps its last
  value. The last value is remembered across restarts.
* The relay may only be on when the temperature is known, the master switch
  is on, the thermostat is in Heat mode, the physical thermostat calls for
  heat, and the window is closed (or was opened less than the grace time ago).
* The relay is switched only when its state is known and differs from the
  desired state, so a relay that is unavailable is left alone.
"""

from __future__ import annotations

import asyncio
from datetime import datetime
import logging
import math
from typing import Any

from homeassistant.components.climate import (
    ClimateEntity,
    ClimateEntityFeature,
    HVACAction,
    HVACMode,
)
from homeassistant.const import (
    ATTR_ENTITY_ID,
    ATTR_TEMPERATURE,
    PRECISION_TENTHS,
    SERVICE_TURN_OFF,
    SERVICE_TURN_ON,
    STATE_OFF,
    STATE_ON,
    UnitOfTemperature,
)
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import (
    async_dispatcher_connect,
    async_dispatcher_send,
)
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.helpers.start import async_at_started
import homeassistant.util.dt as dt_util

from .const import (
    ATTR_HEAT_DEMAND,
    CONF_DEVIATION,
    CONF_HEATER,
    CONF_MASTER,
    CONF_SENSOR,
    CONF_THERMOSTAT_REQUEST,
    CONF_WINDOW,
    CONF_WINDOW_GRACE,
    CONTROL_INTERVAL,
    DEFAULT_DEVIATION,
    DEFAULT_TARGET_TEMP,
    DEFAULT_WINDOW_GRACE,
    DOMAIN,
    MAX_TEMP,
    MIN_TEMP,
    TEMP_STEP,
    signal_settings,
    signal_state,
)
from .data import MagnoliaThermostatConfigEntry

_LOGGER = logging.getLogger(__name__)

HA_DOMAIN = "homeassistant"


async def async_setup_entry(
    hass: HomeAssistant,
    entry: MagnoliaThermostatConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the thermostat entity for a config entry."""
    async_add_entities([MagnoliaThermostat(entry)])


def _as_float(value: str | None) -> float | None:
    """Return the state as a finite float, or None when it is not a number."""
    if value is None:
        return None
    try:
        number = float(value)
    except ValueError:
        return None
    return number if math.isfinite(number) else None


class MagnoliaThermostat(ClimateEntity, RestoreEntity):
    """A virtual thermostat that switches a real heating relay."""

    _attr_has_entity_name = True
    _attr_name = None
    _attr_should_poll = False
    _attr_hvac_modes = [HVACMode.HEAT, HVACMode.OFF]
    _attr_supported_features = (
        ClimateEntityFeature.TARGET_TEMPERATURE
        | ClimateEntityFeature.TURN_ON
        | ClimateEntityFeature.TURN_OFF
    )
    _attr_temperature_unit = UnitOfTemperature.CELSIUS
    _attr_precision = PRECISION_TENTHS
    _attr_target_temperature_step = TEMP_STEP
    _attr_min_temp = MIN_TEMP
    _attr_max_temp = MAX_TEMP

    def __init__(self, entry: MagnoliaThermostatConfigEntry) -> None:
        """Initialise the thermostat from the entry's options."""
        self._entry = entry
        options = entry.options
        # Input entities are fixed for the lifetime of the entity: changing one
        # reloads the entry. Parameters are read live from the options.
        self._master: str = options[CONF_MASTER]
        self._thermostat_request: str = options[CONF_THERMOSTAT_REQUEST]
        self._window: str = options[CONF_WINDOW]
        self._sensor: str = options[CONF_SENSOR]
        self._heater: str = options[CONF_HEATER]

        self._attr_unique_id = entry.entry_id
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry.entry_id)})

        self._attr_hvac_mode = HVACMode.OFF
        self._attr_target_temperature = DEFAULT_TARGET_TEMP
        self._attr_current_temperature: float | None = None

        self._control_lock = asyncio.Lock()
        self._cancel_window_timer: CALLBACK_TYPE | None = None

    @property
    def _deviation(self) -> float:
        return float(self._entry.options.get(CONF_DEVIATION, DEFAULT_DEVIATION))

    @property
    def _window_grace(self) -> float:
        return float(self._entry.options.get(CONF_WINDOW_GRACE, DEFAULT_WINDOW_GRACE))

    @property
    def _heat_demand(self) -> bool:
        """Hysteresis memory, shared with the heat demand binary sensor."""
        return self._entry.runtime_data.heat_demand

    @_heat_demand.setter
    def _heat_demand(self, value: bool) -> None:
        self._entry.runtime_data.heat_demand = value

    # ------------------------------------------------------------------ setup

    async def async_added_to_hass(self) -> None:
        """Restore the last state and start listening to the inputs."""
        await super().async_added_to_hass()

        if (last_state := await self.async_get_last_state()) is not None:
            if last_state.state in self._attr_hvac_modes:
                self._attr_hvac_mode = HVACMode(last_state.state)
            if (target := _as_float(last_state.attributes.get(ATTR_TEMPERATURE))) is not None:
                self._attr_target_temperature = target
            self._heat_demand = bool(last_state.attributes.get(ATTR_HEAT_DEMAND, False))

        self._update_current_temperature()

        self.async_on_remove(
            async_track_state_change_event(
                self.hass,
                [
                    self._master,
                    self._thermostat_request,
                    self._window,
                    self._sensor,
                    self._heater,
                ],
                self._async_input_changed,
            )
        )
        self.async_on_remove(
            async_track_time_interval(
                self.hass, self._async_periodic_control, CONTROL_INTERVAL
            )
        )
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass,
                signal_settings(self._entry.entry_id),
                self._async_settings_changed,
            )
        )
        self.async_on_remove(self._cancel_window_grace_timer)
        # Evaluate once Home Assistant has started (immediately when it already
        # runs, for example after the entry is reloaded).
        self.async_on_remove(async_at_started(self.hass, self._async_started))

    async def _async_started(self, _hass: HomeAssistant) -> None:
        """Run the first evaluation after start."""
        await self._async_control()

    # --------------------------------------------------------------- triggers

    async def _async_input_changed(self, event: Event[EventStateChangedData]) -> None:
        """Re-evaluate when any input entity changes."""
        if event.data["entity_id"] == self._window:
            self._handle_window_change(event)
        if event.data["entity_id"] == self._sensor:
            self._update_current_temperature()
        await self._async_control()

    async def _async_periodic_control(self, _now: datetime) -> None:
        """Safety net: periodic re-evaluation."""
        await self._async_control()

    async def _async_settings_changed(self) -> None:
        """Apply new parameters (deviation, window grace) without a reload."""
        self._schedule_window_grace_timer()
        await self._async_control()

    @callback
    def _handle_window_change(self, event: Event[EventStateChangedData]) -> None:
        """When the window opens, re-evaluate as soon as the grace time ends."""
        self._schedule_window_grace_timer()

    @callback
    def _schedule_window_grace_timer(self) -> None:
        """Wake up when an open window's grace time runs out."""
        self._cancel_window_grace_timer()
        state = self.hass.states.get(self._window)
        if state is None or state.state != STATE_ON:
            return
        open_for = (dt_util.utcnow() - state.last_changed).total_seconds()
        remaining = self._window_grace - open_for
        if remaining > 0:
            self._cancel_window_timer = async_call_later(
                self.hass, remaining, self._async_window_grace_ended
            )

    async def _async_window_grace_ended(self, _now: datetime) -> None:
        """Re-evaluate when the window has been open for the grace time."""
        self._cancel_window_timer = None
        await self._async_control()

    @callback
    def _cancel_window_grace_timer(self) -> None:
        """Cancel a pending window grace timer."""
        if self._cancel_window_timer is not None:
            self._cancel_window_timer()
            self._cancel_window_timer = None

    # ---------------------------------------------------------- user actions

    async def async_set_hvac_mode(self, hvac_mode: HVACMode) -> None:
        """Turn the room's heating on (Heat) or off."""
        if hvac_mode not in self._attr_hvac_modes:
            raise HomeAssistantError(f"Unsupported HVAC mode: {hvac_mode}")
        self._attr_hvac_mode = hvac_mode
        await self._async_control()

    async def async_set_temperature(self, **kwargs: Any) -> None:
        """Set a new target temperature."""
        if (temperature := kwargs.get(ATTR_TEMPERATURE)) is None:
            return
        self._attr_target_temperature = float(temperature)
        await self._async_control()

    async def async_turn_on(self) -> None:
        """Turn the thermostat on."""
        await self.async_set_hvac_mode(HVACMode.HEAT)

    async def async_turn_off(self) -> None:
        """Turn the thermostat off."""
        await self.async_set_hvac_mode(HVACMode.OFF)

    # ----------------------------------------------------------------- state

    @property
    def hvac_action(self) -> HVACAction:
        """Report whether the relay is heating."""
        if self._attr_hvac_mode == HVACMode.OFF:
            return HVACAction.OFF
        if self._is_on(self._heater):
            return HVACAction.HEATING
        return HVACAction.IDLE

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose the hysteresis memory (also used to restore it)."""
        return {ATTR_HEAT_DEMAND: self._heat_demand}

    @callback
    def _update_current_temperature(self) -> None:
        """Copy the room temperature from the sensor."""
        state = self.hass.states.get(self._sensor)
        self._attr_current_temperature = _as_float(state.state if state else None)

    def _is_on(self, entity_id: str) -> bool:
        state = self.hass.states.get(entity_id)
        return state is not None and state.state == STATE_ON

    def _window_allows_heating(self) -> bool:
        """Closed window, or opened less than the grace time ago."""
        state = self.hass.states.get(self._window)
        if state is None:
            return False
        if state.state == STATE_OFF:
            return True
        if state.state == STATE_ON:
            open_for = (dt_util.utcnow() - state.last_changed).total_seconds()
            return open_for < self._window_grace
        return False

    # --------------------------------------------------------------- control

    async def _async_control(self) -> None:
        """Evaluate the inputs and switch the relay when needed."""
        async with self._control_lock:
            self._update_current_temperature()
            temperature = self._attr_current_temperature
            target = float(self._attr_target_temperature or DEFAULT_TARGET_TEMP)

            # Hysteresis memory; only updated while the temperature is known.
            if temperature is not None:
                lower = round(target - self._deviation, 2)
                upper = round(target + self._deviation, 2)
                self._heat_demand = temperature <= lower or (
                    temperature < upper and self._heat_demand
                )

            relay_should_be_on = (
                temperature is not None
                and self._is_on(self._master)
                and self._attr_hvac_mode == HVACMode.HEAT
                and self._is_on(self._thermostat_request)
                and self._window_allows_heating()
            )
            desired = STATE_ON if relay_should_be_on and self._heat_demand else STATE_OFF

            # Master not on: desired is "off", so the relay is switched off as soon
            # as the master turns off, and again whenever it is turned back on.
            heater_state = self.hass.states.get(self._heater)
            if (
                heater_state is not None
                and heater_state.state in (STATE_ON, STATE_OFF)
                and heater_state.state != desired
            ):
                service = SERVICE_TURN_ON if desired == STATE_ON else SERVICE_TURN_OFF
                try:
                    await self.hass.services.async_call(
                        HA_DOMAIN,
                        service,
                        {ATTR_ENTITY_ID: self._heater},
                        blocking=True,
                        context=self._context,
                    )
                except HomeAssistantError as err:
                    _LOGGER.error("Could not switch %s %s: %s", self._heater, desired, err)

            self.async_write_ha_state()
            async_dispatcher_send(self.hass, signal_state(self._entry.entry_id))
