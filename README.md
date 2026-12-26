# Kendaraan Bermotor Jawa Barat (Laravel + Inertia + React)

Butuh PHP 8.2+, Composer, Node 20+. Dari folder ini:

    composer create-project laravel/laravel:^12 ../jabar
    cp -R app database resources routes package.json vite.config.js ../jabar/
    cd ../jabar
    composer require inertiajs/inertia-laravel:^2
    npm install && npm run build
    php artisan serve

Buka http://127.0.0.1:8000. Data dibaca dari database/data/*.csv oleh DashboardController.
