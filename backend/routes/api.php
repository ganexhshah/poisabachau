<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CalendarEventController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\GoalController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\StorageController;
use App\Http\Controllers\Api\TransactionController;
use Illuminate\Support\Facades\Route;

// ── Public Routes ─────────────────────────
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ── Protected Routes ──────────────────────
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::put('/user/preferences', [AuthController::class, 'updatePreferences']);
    Route::put('/user/password', [AuthController::class, 'updatePassword']);

    // Accounts
    Route::post('/accounts/transfer', [AccountController::class, 'transfer']);
    Route::apiResource('accounts', AccountController::class);

    // Categories
    Route::apiResource('categories', CategoryController::class)->only(['index', 'store', 'destroy']);

    // Transactions
    Route::apiResource('transactions', TransactionController::class);

    // Goals
    Route::post('/goals/{goal}/deposit', [GoalController::class, 'deposit']);
    Route::apiResource('goals', GoalController::class);

    // Calendar Events & Bills
    Route::apiResource('events', CalendarEventController::class);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/read-all', [NotificationController::class, 'readAll']);
    Route::put('/notifications/{notification}/read', [NotificationController::class, 'read']);
    Route::delete('/notifications/clear', [NotificationController::class, 'clearAll']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

    // Reports & Dashboard
    Route::get('/dashboard/summary', [ReportController::class, 'dashboard']);
    Route::get('/reports/data', [ReportController::class, 'reports']);
    Route::get('/reports/stats', [ReportController::class, 'typeStats']);

    // Storage
    Route::get('/attachments', [StorageController::class, 'attachments']);
    Route::post('/storage/upload', [StorageController::class, 'upload']);
    Route::delete('/storage/delete', [StorageController::class, 'delete']);
    Route::post('/storage/detach', [StorageController::class, 'detach']);
});
