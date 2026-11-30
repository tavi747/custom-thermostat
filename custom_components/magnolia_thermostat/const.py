"""Constants for the Magnolia Thermostat integration."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "magnolia_thermostat"

# The hub entry has no settings. It exists so the integration (and with it the
# sidebar panel) loads even when there are no thermostats.
CONF_ENTRY_TYPE: Final = "entry_type"
ENTRY_TYPE_HUB: Final = "hub"
HUB_UNIQUE_ID: Final = f"{DOMAIN}_hub"
HUB_TITLE: Final = "Thermostats panel"

CONF_AREA: Final = "area"
CONF_MASTER: Final = "master_entity"
CONF_THERMOSTAT_REQUEST: Final = "thermostat_request_entity"
CONF_WINDOW: Final = "window_entity"
CONF_SENSOR: Final = "temperature_entity"
CONF_HEATER: Final = "heater_entity"
CONF_DEVIATION: Final = "deviation"
CONF_WINDOW_GRACE: Final = "window_grace"

# Optional measurement inputs, shown as sensors on the thermostat's device.
CONF_POWER: Final = "power_entity"
CONF_CURRENT: Final = "current_entity"
CONF_VOLTAGE: Final = "voltage_entity"
CONF_ENERGY_MONTH: Final = "energy_month_entity"
CONF_ENERGY_TODAY: Final = "energy_today_entity"

OPTIONAL_SENSOR_KEYS: Final = (
    CONF_POWER,
    CONF_CURRENT,
    CONF_VOLTAGE,
    CONF_ENERGY_MONTH,
    CONF_ENERGY_TODAY,
)

# Options that name input entities. Changing one of them reloads the entry;
# changing only a parameter (deviation, window grace) is applied live.
ENTITY_KEYS: Final = (
    CONF_MASTER,
    CONF_THERMOSTAT_REQUEST,
    CONF_WINDOW,
    CONF_SENSOR,
    CONF_HEATER,
    *OPTIONAL_SENSOR_KEYS,
)

DEFAULT_DEVIATION: Final = 0.3
DEFAULT_WINDOW_GRACE: Final = 60  # seconds
DEFAULT_TARGET_TEMP: Final = 22.0

MIN_DEVIATION: Final = 0.1
MAX_DEVIATION: Final = 5.0
MIN_WINDOW_GRACE: Final = 0
MAX_WINDOW_GRACE: Final = 3600

MIN_TEMP: Final = 5.0
MAX_TEMP: Final = 35.0
TEMP_STEP: Final = 0.1

# Safety net: periodic re-evaluation, like the blueprint's time_pattern trigger.
CONTROL_INTERVAL: Final = timedelta(minutes=1)

ATTR_HEAT_DEMAND: Final = "heat_demand"
ATTR_SOURCE_ENTITY: Final = "source_entity"

# Sidebar panel
PANEL_URL_PATH: Final = "magnolia-thermostat"
PANEL_TITLE: Final = "Thermostats"
PANEL_ICON: Final = "mdi:thermostat"
PANEL_ELEMENT: Final = "magnolia-thermostat-panel"
STATIC_BASE_URL: Final = "/magnolia_thermostat_static"

# Dashboard card
CARD_ELEMENT: Final = "magnolia-thermostat-card"


def signal_settings(entry_id: str) -> str:
    """Dispatcher signal sent when a thermostat's parameters change."""
    return f"{DOMAIN}_settings_{entry_id}"


def signal_state(entry_id: str) -> str:
    """Dispatcher signal sent after a thermostat re-evaluates."""
    return f"{DOMAIN}_state_{entry_id}"
