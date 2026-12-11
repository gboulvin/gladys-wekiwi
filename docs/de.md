# Wekiwi

Das indexierte Angebot von Wekiwi folgt dem Großhandelsmarkt für Strom Monat für Monat. Diese Integration stellt den kWh-Preis des aktuellen und des nächsten Monats aus einem Monatskalender bereit.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store der externen Integrationen.
2. Suchen Sie **Wekiwi** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Füllen Sie im Tab **Konfiguration** das Feld **Monatlicher Preiskalender** aus: ein Eintrag `JJJJ-MM=Preis` pro Monat, in Euro pro kWh, durch Semikolons getrennt (zum Beispiel `2026-01=0.1523;2026-02=0.1480`). Ein Dezimalkomma ist erlaubt. Übernehmen Sie die Preise aus Ihrem Wekiwi-Vertrag oder Ihren Rechnungen. Die Schaltfläche **Kalender prüfen** validiert die Einträge.

Der Kalender wird von Hand eingegeben: Es ist kein Wekiwi-Konto nötig und keine Daten verlassen Ihr Zuhause. Die Integration ist nur für Frankreich verfügbar.

## Nutzung

Fügen Sie das Gerät **Wekiwi-Monatspreis** im Tab Entdeckung hinzu. Es hat zwei Sensoren, _Preis des aktuellen Monats_ und _Preis des nächsten Monats_ (€/kWh), mit Verlauf. Gladys prüft jede Minute, ein neuer Monat wird also kurz nach Mitternacht übernommen. Ein Monat, der im Kalender fehlt, veröffentlicht nichts: Tragen Sie ihn rechtzeitig ein.

## Szenen und Dashboards

- **Auslöser** _Monatspreis geändert_: wird beim Monatswechsel ausgelöst, wenn sich der Preis ändert, mit den Variablen `price`, `previous_price`, `month` und `direction` (Filter Anstieg oder Rückgang). Direkt nach einem Neustart wird er nicht ausgelöst.
- **Aktion** _Preise aktualisieren_: liest den Kalender neu und veröffentlicht die Preise; liefert `price` (-1, wenn unbekannt) und `month`.
- **Widget** _Wekiwi-Preise_: Preise des aktuellen und nächsten Monats, Kalenderstatus und eine Schaltfläche zum Aktualisieren.

Fragen? Stellen Sie sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-wekiwi/issues).
