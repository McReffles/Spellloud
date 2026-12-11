
# Spellloud

Sistema Multi-Tenant para administrar múltiples restaurantes desde una sola plataforma.

## Proceso de despliegue

### 1. Descargar el proyecto

Clonar el repositorio:

git clone https://github.com/McReffles/Spellloud.git

Entrar en la carpeta:

cd Spellloud

### 2. Instalar dependencias

Instalar las dependencias de Laravel:

composer install

Instalar las dependencias de Node:

npm install

### 3. Configurar las variables de entorno

Crear una copia del archivo de configuración de ejemplo y nombrarla .env

### 4. Generar la clave de Laravel

php artisan key:generate

### 5. Ejecutar el proyecto

Iniciar el servidor de Laravel:

php artisan serve

Abrir el navegador en:

http://127.0.0.1:8000

### 6. Compilar para producción

Para generar los archivos optimizados:

npm run build

