# Wekiwi

Wekiwi's indexed offer follows the wholesale electricity market month by month. This integration exposes the kWh price of the current and the next month, from a monthly calendar.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Wekiwi** and click **Install**.
3. Wait for the container to start.

## Configuration

In the **Configuration** tab, fill in **Monthly price calendar**: one `YYYY-MM=price` entry per month, in euros per kWh, separated by semicolons (for example `2026-01=0.1523;2026-02=0.1480`). A decimal comma is accepted. Copy the prices from your Wekiwi contract or invoices. Click **Check the calendar** to validate the entries.

The calendar is typed by hand: no Wekiwi account is needed and no data leaves your home. The integration is available for France only.

## Usage

Add the **Wekiwi monthly price** device from the Discovery tab. It has two sensors, _Current month price_ and _Next month price_ (€/kWh), with history. Gladys checks once a minute, so a new month is picked up right after midnight. A month missing from the calendar publishes nothing: add it in time.

## Scenes and dashboards

- **Trigger** _Monthly price changed_: fired at the turn of the month when the price differs, with the variables `price`, `previous_price`, `month` and `direction` (filter on increase or decrease). It is not fired right after a restart.
- **Action** _Refresh the prices_: re-reads the calendar and publishes the prices; returns `price` (-1 if unknown) and `month`.
- **Widget** _Wekiwi prices_: current and next month prices, calendar status and a refresh button.

Questions? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-wekiwi/issues).
