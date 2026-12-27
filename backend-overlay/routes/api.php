<?php

use App\Http\Controllers\Api\Admin\AdminCategoryController;
use App\Http\Controllers\Api\Admin\AdminCourseController;
use App\Http\Controllers\Api\Admin\AdminPageController;
use App\Http\Controllers\Api\Admin\AdminPostController;
use App\Http\Controllers\Api\Admin\AiController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\InquiryController;
use App\Http\Controllers\Api\Admin\MediaController;
use App\Http\Controllers\Api\Admin\MenuController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Public\PublicCategoryController;
use App\Http\Controllers\Api\Public\PublicCourseController;
use App\Http\Controllers\Api\Public\PublicInquiryController;
use App\Http\Controllers\Api\Public\PublicPageController;
use App\Http\Controllers\Api\Public\PublicPostController;
use App\Http\Controllers\Api\Public\SiteController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // ---- Public (no authentication) ----
    Route::name('public.')->group(function () {
        Route::get('site', SiteController::class)->name('site');
        Route::get('categories', [PublicCategoryController::class, 'index'])->name('categories.index');
        Route::get('courses', [PublicCourseController::class, 'index'])->name('courses.index');
        Route::get('courses/{slug}', [PublicCourseController::class, 'show'])->name('courses.show');
        Route::get('posts', [PublicPostController::class, 'index'])->name('posts.index');
        Route::get('posts/{slug}', [PublicPostController::class, 'show'])->name('posts.show');
        Route::get('pages/{slug}', [PublicPageController::class, 'show'])->name('pages.show');
        Route::post('inquiries', [PublicInquiryController::class, 'store'])
            ->middleware('throttle:inquiries')->name('inquiries.store');
    });

    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login')->name('auth.login');

    // ---- Authenticated ----
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');
        Route::get('auth/me', [AuthController::class, 'me'])->name('auth.me');

        Route::prefix('admin')->name('admin.')->group(function () {
            Route::get('dashboard', DashboardController::class)->name('dashboard');

            // Courses, posts, pages: CRUD + publish/unpublish
            foreach ([
                'courses' => AdminCourseController::class,
                'posts' => AdminPostController::class,
                'pages' => AdminPageController::class,
            ] as $name => $controller) {
                Route::apiResource($name, $controller)->parameters([$name => 'id']);
                Route::post("$name/{id}/publish", [$controller, 'publish'])->name("$name.publish");
                Route::post("$name/{id}/unpublish", [$controller, 'unpublish'])->name("$name.unpublish");
            }

            Route::apiResource('categories', AdminCategoryController::class)->parameters(['categories' => 'id']);
            Route::apiResource('media', MediaController::class)->only(['index', 'store', 'destroy'])->parameters(['media' => 'id']);

            Route::get('inquiries', [InquiryController::class, 'index'])->name('inquiries.index');
            Route::get('inquiries/{id}', [InquiryController::class, 'show'])->name('inquiries.show');
            Route::patch('inquiries/{id}/status', [InquiryController::class, 'updateStatus'])->name('inquiries.status');
            Route::delete('inquiries/{id}', [InquiryController::class, 'destroy'])->name('inquiries.destroy');

            Route::post('ai/generate', [AiController::class, 'generate'])->middleware('throttle:ai')->name('ai.generate');

            // Admin-only area
            Route::middleware('can:manage-site')->group(function () {
                Route::apiResource('users', UserController::class)->parameters(['users' => 'id']);
                Route::get('settings', [SettingController::class, 'show'])->name('settings.show');
                Route::put('settings', [SettingController::class, 'update'])->name('settings.update');
                Route::get('menu', [MenuController::class, 'show'])->name('menu.show');
                Route::put('menu', [MenuController::class, 'update'])->name('menu.update');
            });
        });
    });
});
