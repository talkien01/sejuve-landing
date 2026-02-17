# Usar una imagen ligera de Nginx como base
FROM nginx:alpine

# Copiar los archivos del proyecto al directorio predeterminado de Nginx
COPY . /usr/share/nginx/html

# Exponer el puerto 80 para el tráfico web
EXPOSE 80

# El comando por defecto de nginx:alpine arranca el servidor automáticamente
