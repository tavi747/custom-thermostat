"""Config flow for the Magnolia Thermostat integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components.sensor import SensorDeviceClass
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.const import CONF_NAME, UnitOfTemperature
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    CONF_AREA,
    CONF_CURRENT,
    CONF_DEVIATION,
    CONF_ENERGY_MONTH,
    CONF_ENERGY_TODAY,
    CONF_HEATER,
    CONF_MASTER,
    CONF_POWER,
    CONF_SENSOR,
    CONF_THERMOSTAT_REQUEST,
    CONF_VOLTAGE,
    CONF_WINDOW,
    CONF_WINDOW_GRACE,
    DEFAULT_DEVIATION,
    DEFAULT_WINDOW_GRACE,
    DOMAIN,
    MAX_DEVIATION,
    MAX_WINDOW_GRACE,
    MIN_DEVIATION,
    MIN_WINDOW_GRACE,
)

# Optional measurement inputs and the sensor device class each must have.
OPTIONAL_SENSOR_CLASSES: dict[str, SensorDeviceClass] = {
    CONF_POWER: SensorDeviceClass.POWER,
    CONF_CURRENT: SensorDeviceClass.CURRENT,
    CONF_VOLTAGE: SensorDeviceClass.VOLTAGE,
    CONF_ENERGY_MONTH: SensorDeviceClass.ENERGY,
    CONF_ENERGY_TODAY: SensorDeviceClass.ENERGY,
}


def _sensor_selector(device_class: SensorDeviceClass) -> selector.EntitySelector:
    return selector.EntitySelector(
        selector.EntitySelectorConfig(domain="sensor", device_class=device_class)
    )


def settings_schema() -> vol.Schema:
    """Schema for the entities and parameters, shared by setup and options."""
    schema: dict[vol.Marker, Any] = {
        vol.Required(CONF_MASTER): selector.EntitySelector(
            selector.EntitySelectorConfig(domain="input_boolean")
        ),
        vol.Required(CONF_THERMOSTAT_REQUEST): selector.EntitySelector(
            selector.EntitySelectorConfig(domain="binary_sensor")
        ),
        vol.Required(CONF_WINDOW): selector.EntitySelector(
            selector.EntitySelectorConfig(domain="binary_sensor")
        ),
        vol.Required(CONF_SENSOR): _sensor_selector(SensorDeviceClass.TEMPERATURE),
        vol.Required(CONF_HEATER): selector.EntitySelector(
            selector.EntitySelectorConfig(domain=["switch", "light"])
        ),
        vol.Required(CONF_DEVIATION, default=DEFAULT_DEVIATION): selector.NumberSelector(
            selector.NumberSelectorConfig(
                min=MIN_DEVIATION,
                max=MAX_DEVIATION,
                step=0.1,
                unit_of_measurement=UnitOfTemperature.CELSIUS,
                mode=selector.NumberSelectorMode.BOX,
            )
        ),
        vol.Required(
            CONF_WINDOW_GRACE, default=DEFAULT_WINDOW_GRACE
        ): selector.NumberSelector(
            selector.NumberSelectorConfig(
                min=MIN_WINDOW_GRACE,
                max=MAX_WINDOW_GRACE,
                step=1,
                unit_of_measurement="s",
                mode=selector.NumberSelectorMode.BOX,
            )
        ),
    }
    for key, device_class in OPTIONAL_SENSOR_CLASSES.items():
        schema[vol.Optional(key)] = _sensor_selector(device_class)
    return vol.Schema(schema)


class MagnoliaThermostatConfigFlow(ConfigFlow, domain=DOMAIN):
    """Create one thermostat (one device) per room."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the room name, area, entities and parameters."""
        if user_input is not None:
            # One thermostat per relay: two controllers on one relay would fight.
            self._async_abort_entries_match({CONF_HEATER: user_input[CONF_HEATER]})
            name = user_input.pop(CONF_NAME)
            area = user_input.pop(CONF_AREA, None)
            return self.async_create_entry(
                title=name,
                data={CONF_AREA: area} if area else {},
                options=user_input,
            )

        schema = vol.Schema(
            {
                vol.Required(CONF_NAME): selector.TextSelector(),
                vol.Optional(CONF_AREA): selector.AreaSelector(),
            }
        ).extend(settings_schema().schema)
        return self.async_show_form(step_id="user", data_schema=schema)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Return the options flow."""
        return MagnoliaThermostatOptionsFlow()


class MagnoliaThermostatOptionsFlow(OptionsFlow):
    """Change the entities and parameters of an existing thermostat."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Show the settings form, prefilled with the current values.

        An optional sensor that is cleared is left out of user_input, so it is
        removed from the options.
        """
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                settings_schema(), self.config_entry.options
            ),
        )
