# Wekiwi

La oferta indexada de Wekiwi sigue el mercado mayorista de electricidad mes a mes. Esta integración expone el precio del kWh del mes actual y del próximo, a partir de un calendario mensual.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Wekiwi** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

En la pestaña **Configuración**, rellene **Calendario de precios mensuales**: una entrada `AAAA-MM=precio` por mes, en euros por kWh, separadas por punto y coma (por ejemplo `2026-01=0.1523;2026-02=0.1480`). Se acepta la coma decimal. Copie los precios de su contrato o de sus facturas de Wekiwi. El botón **Comprobar el calendario** valida las entradas.

El calendario se introduce a mano: no hace falta ninguna cuenta de Wekiwi y ningún dato sale de su casa. La integración está disponible solo para Francia.

## Uso

Añada el dispositivo **Precio mensual Wekiwi** desde la pestaña Descubrimiento. Tiene dos sensores, _Precio del mes actual_ y _Precio del mes próximo_ (€/kWh), con historial. Gladys comprueba cada minuto, así que un mes nuevo se toma justo después de medianoche. Un mes ausente del calendario no publica nada: añádalo a tiempo.

## Escenas y paneles

- **Disparador** _Precio mensual modificado_: se emite al cambiar de mes si el precio difiere, con las variables `price`, `previous_price`, `month` y `direction` (filtro subida o bajada). No se emite justo tras un reinicio.
- **Acción** _Actualizar los precios_: vuelve a leer el calendario y publica los precios; devuelve `price` (-1 si se desconoce) y `month`.
- **Widget** _Precios Wekiwi_: precios del mes actual y del próximo, estado del calendario y un botón de actualización.

¿Dudas? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-wekiwi/issues).
