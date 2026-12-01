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
    CONF_DEFAULT_MASTER,
    CONF_DEVIATION,
    CONF_ENERGY_MONTH,
    CONF_ENTRY_TYPE,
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
    ENTRY_TYPE_HUB,
    HUB_TITLE,
    HUB_UNIQUE_ID,
    MAX_DEVIATION,
    MAX_WINDOW_GRACE,
    MIN_DEVIATION,
    MIN_WINDOW_GRACE,
    SCHEDULE_KEYS,
)
from .data import hub_entry, is_hub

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
    """Create the hub (sidebar panel) first, then one thermostat per room."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the room name, area, entities and parameters.

        Before the hub exists, set up the hub instead. The panel's API passes
        user_input directly and always creates a thermostat.
        """
        if user_input is None and HUB_UNIQUE_ID not in self._async_current_ids():
            return await self.async_step_hub()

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
        suggested: dict[str, Any] = {}
        hub = hub_entry(self.hass)
        if hub is not None and (master := hub.options.get(CONF_DEFAULT_MASTER)):
            suggested[CONF_MASTER] = master
        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(schema, suggested),
        )

    async def async_step_hub(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm adding the hub, which shows the Thermostats sidebar panel."""
        if user_input is not None:
            return await self._async_create_hub()
        return self.async_show_form(step_id="hub", data_schema=vol.Schema({}))

    async def async_step_import(self, import_data: dict[str, Any]) -> ConfigFlowResult:
        """Add the hub to an install that has only thermostats."""
        return await self._async_create_hub()

    async def _async_create_hub(self) -> ConfigFlowResult:
        await self.async_set_unique_id(HUB_UNIQUE_ID)
        self._abort_if_unique_id_configured(error="hub_already_configured")
        return self.async_create_entry(
            title=HUB_TITLE, data={CONF_ENTRY_TYPE: ENTRY_TYPE_HUB}
        )

    @classmethod
    @callback
    def async_supports_options_flow(cls, config_entry: ConfigEntry) -> bool:
        """The hub has no settings; only thermostats can be configured."""
        return not is_hub(config_entry)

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
        removed from the options. The schedule options are not on this form and
        are kept as they are.
        """
        if user_input is not None:
            kept = {k: v for k, v in self.config_entry.options.items() if k in SCHEDULE_KEYS}
            return self.async_create_entry(data={**kept, **user_input})

        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                settings_schema(), self.config_entry.options
            ),
        )
