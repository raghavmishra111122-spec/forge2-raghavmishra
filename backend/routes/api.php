<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\TicketReplyController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Ticket routes
    Route::apiResource('tickets', TicketController::class)->only(['index', 'store', 'show', 'update']);
    Route::post('/tickets/{ticket}/claim', [TicketController::class, 'claim']);
    Route::post('/tickets/{ticket}/assign', [TicketController::class, 'assign']);

    // Ticket reply routes
    Route::get('/tickets/{ticket}/replies', [TicketReplyController::class, 'index']);
    Route::post('/tickets/{ticket}/replies', [TicketReplyController::class, 'store']);
});