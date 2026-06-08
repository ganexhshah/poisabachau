# ─────────────────────────────────────────────────────────
#  PHP 8.3 FPM — Laravel Application Image
# ─────────────────────────────────────────────────────────
FROM php:8.4-fpm-alpine

# System labels
LABEL maintainer="PaisaTrack Dev Team"
LABEL description="Laravel PHP-FPM image with all required extensions"

# ── Install system dependencies ──────────────────────────
RUN apk add --no-cache \
    bash \
    curl \
    git \
    unzip \
    zip \
    libpng-dev \
    libjpeg-turbo-dev \
    libwebp-dev \
    freetype-dev \
    libzip-dev \
    icu-dev \
    oniguruma-dev \
    linux-headers \
    nodejs \
    npm \
    $PHPIZE_DEPS

# ── Install PHP extensions ───────────────────────────────
RUN docker-php-ext-configure gd \
        --with-freetype \
        --with-jpeg \
        --with-webp \
    && docker-php-ext-install -j$(nproc) \
        pdo_mysql \
        mbstring \
        exif \
        pcntl \
        bcmath \
        gd \
        zip \
        intl \
        opcache \
    && pecl install redis \
    && docker-php-ext-enable redis

# ── Install Composer ─────────────────────────────────────
COPY --from=composer:2.7 /usr/bin/composer /usr/bin/composer

# ── Create non-root user ─────────────────────────────────
RUN addgroup -g 1000 laravel && adduser -u 1000 -G laravel -s /bin/sh -D laravel

# ── Set working directory ─────────────────────────────────
WORKDIR /var/www

# ── Copy application (during build only; dev uses volume) ─
COPY --chown=laravel:laravel . .

# ── Set file permissions ──────────────────────────────────
RUN mkdir -p storage/logs storage/framework/{cache,sessions,views} bootstrap/cache \
    && chown -R laravel:laravel storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

USER laravel

EXPOSE 9000
CMD ["php-fpm"]
