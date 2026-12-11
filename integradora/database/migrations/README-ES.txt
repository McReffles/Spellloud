MIGRACIONES LARAVEL 13 + POSTGRESQL (SUPABASE)
=============================================

CONTENIDO
---------
- Reemplazo de la migración inicial de users (UUID y sessions compatibles).
- 7 migraciones de dominio:
  1. Acceso y restaurantes
  2. Catálogo
  3. Carritos
  4. Clientes y pedidos
  5. Pagos
  6. Repartidores y entregas
  7. Administración y soporte
- Ejemplo de modelo User con HasUuids.

IMPORTANTE: NO ejecutar migrate:fresh ni db:wipe en producción/Supabase.
Estas migraciones crean tablas nuevas. Antes de ejecutarlas, confirma que la
base de datos de Supabase está vacía de tablas de aplicación o que aceptas
eliminar únicamente las tablas antiguas de la aplicación mediante un plan
separado. No borres esquemas internos de Supabase (auth, storage, realtime,
extensions, vault, etc.).

INSTALACIÓN EN EL PROYECTO
--------------------------
1. Haz una copia de seguridad del proyecto.
2. Reemplaza:
   database/migrations/0001_01_01_000000_create_users_table.php
   por el archivo incluido en este paquete.
3. Copia los 7 archivos 2026_12_02_*.php a database/migrations/.
4. No reemplaces las migraciones cache y jobs: consérvalas como están.
5. Revisa app/Models/User.php y adapta el ejemplo:
   - agrega el import HasUuids
   - agrega HasUuids a los traits de la clase
   No reemplaces ciegamente el User.php generado por el starter kit si tiene
   traits o métodos adicionales de Inertia/Fortify.
6. En .env usa temporalmente:
   SESSION_DRIVER=file
   CACHE_STORE=database o file (si database, las migraciones cache crean tablas)
   QUEUE_CONNECTION=database o sync (las migraciones jobs crean tablas)
   Para desarrollo inicial puedes usar file y sync si prefieres no depender
   de esas tablas.
7. php artisan config:clear

CONEXIÓN SUPABASE
-----------------
En Supabase Dashboard:
  Project -> Connect -> Session pooler

Usa los datos del Session Pooler en el .env. No compartas ni subas el .env.
DB_CONNECTION=pgsql
DB_HOST=HOST_DEL_SESSION_POOLER
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=USUARIO_DEL_SESSION_POOLER
DB_PASSWORD="TU_PASSWORD"
DB_SSLMODE=require

Si tu versión de Laravel no reconoce DB_SSLMODE automáticamente, configura
la opción sslmode=require en la configuración pgsql de config/database.php
(dentro de options) o utiliza la configuración que muestra Supabase para PHP.

Después:
  php artisan config:clear
  php artisan db:show
  php artisan migrate:status

APLICAR MIGRACIONES
-------------------
Cuando confirmes que la base de datos está preparada para recibir el esquema:
  php artisan migrate

Laravel ejecutará las migraciones pendientes en orden y creará la tabla
migrations para llevar el registro.

VERIFICACIÓN
------------
  php artisan migrate:status
  php artisan db:show

Si falla una migración:
- No ejecutes migrate:fresh.
- Copia el error completo.
- No borres la tabla migrations ni tablas manualmente sin revisar el estado.

DECISIONES DEL MODELO
--------------------
- UUID en usuarios y entidades principales.
- Roles globales en roles/user_roles: super_admin, customer, courier.
- Roles por restaurante en restaurant_members: owner, manager, staff.
- Un carrito único por combinación user_id + restaurant_id.
- Disponibilidad manual en productos/variantes/opciones.
- Un pedido pertenece a un restaurante.
- Pagos: cash y online.
- Datos de productos/precios se copian a order_items y order_item_options.
- Repartidores pertenecen a la plataforma.
- Las tablas courier_locations guardan ubicaciones; implementar retención,
  consentimiento y acceso restringido antes de activar seguimiento GPS.

LIMITACIONES QUE DEBEN RESOLVERSE EN LA LÓGICA DE LARAVEL
--------------------------------------------------------
Las claves foráneas garantizan que los registros referenciados existan, pero
no garantizan por sí solas que product_id, variant_id, modifier_option_id y
restaurant_id pertenezcan al mismo tenant. Validar siempre esas relaciones
en servicios/policies/transacciones de Laravel. Añadir constraints compuestas
o triggers PostgreSQL en una fase posterior si queremos defensa adicional
en la propia base de datos.

Los estados se guardan como strings deliberadamente; validar transiciones en
servicios Laravel. No confiar en valores enviados por React.

Los pagos online necesitan integración con un proveedor y webhooks firmados.
Nunca almacenar PAN/CVV ni secretos del proveedor en estas tablas.
