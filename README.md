# Spellloud

Sistema Multi-Tenant para administrar multiples restaurantes 


## Proceso De Despliegue

1. Descargar el archivo en .zip o copiar el repositorio

git clone https://github.com/McReffles/Spellloud

Entrar en la carpeta:

cd Spellloud

3. Instalar dependencias

Las de laravel

composer install

Las de Node

npm install

3. Configurar variables de entorno

duplicar el archivo ".env.example" y cambiar su nombre a .env

4.Generar la clave de Laravel:

php artisan key:generate


5. Ejecutar el proyecto

En una terminal, iniciar Laravel:

php artisan serve


Abrir en el navegador:

http://127.0.0.1:8000

6. Compilar para producción

Para generar los archivos optimizados:

npm run build
