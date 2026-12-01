# Build React frontend
FROM node:22-alpine AS frontend-build

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY frontend/ ./

RUN npm run build


# Laravel backend
FROM php:8.2-apache

RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    libpng-dev \
    libjpeg-dev \
    libfreetype6-dev \
    libonig-dev \
    libxml2-dev \
    libpq-dev \
    libsqlite3-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install \
    pdo_mysql \
    pdo_pgsql \
    pdo_sqlite \
    mbstring \
    bcmath \
    exif \
    pcntl \
    gd \
    zip \
   && a2enmod rewrite \
   && sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf \
   && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:10000>/' \
   /etc/apache2/sites-available/000-default.conf \
   && sed -i 's|DocumentRoot /var/www/html|DocumentRoot /var/www/html/public|' \
  /etc/apache2/sites-available/000-default.conf \
  && echo '<Directory /var/www/html/public>' >> /etc/apache2/apache2.conf \
&& echo 'AllowOverride All' >> /etc/apache2/apache2.conf \
&& echo 'Require all granted' >> /etc/apache2/apache2.conf \
&& echo '</Directory>' >> /etc/apache2/apache2.conf \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY backend/ ./

RUN composer install \
    --no-dev \
    --prefer-dist \
    --no-interaction \
    --optimize-autoloader

RUN mkdir -p /var/www/html/storage/app/public/products \
    && php artisan storage:link || true

# Copy React build into Laravel public directory
COPY --from=frontend-build /app/frontend/dist/ /var/www/html/public/

RUN chown -R www-data:www-data storage bootstrap/cache public/storage \
    && chmod -R 775 storage bootstrap/cache public/storage

EXPOSE 10000

CMD ["apache2-foreground"]
