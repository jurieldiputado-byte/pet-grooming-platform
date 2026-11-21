<?php

use App\Http\Controllers\Api\GroomingRecordController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\FeedbackController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PetController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\GroomerController;
use App\Http\Controllers\Api\AvailabilityController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\CustomerController;
use Illuminate\Support\Facades\Route;

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public service browsing
Route::get('/services', [ServiceController::class, 'index']);
Route::get('/services/{id}', [ServiceController::class, 'show']);

// Public groomer browsing
Route::get('/groomers', [GroomerController::class, 'index']);
Route::get('/groomers/{id}', [GroomerController::class, 'show']);

// Public availability browsing
Route::get('/availabilities', [AvailabilityController::class, 'index']);
Route::get('/availabilities/{id}', [AvailabilityController::class, 'show']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Admin Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Customer Management
    Route::get('/customers', [CustomerController::class, 'index']);

    // Appointment management
    Route::get('/appointments', [AppointmentController::class, 'index']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::get('/appointments/{id}', [AppointmentController::class, 'show']);
    Route::patch('/appointments/{id}/status', [AppointmentController::class, 'updateStatus']);

    // Authentication
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);

    // Pet management
    Route::apiResource('pets', PetController::class);

    // Service management
    Route::post('/services', [ServiceController::class, 'store']);
    Route::match(['put', 'patch'], '/services/{id}', [ServiceController::class, 'update']);
    Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

    // Groomer management
    Route::post('/groomers', [GroomerController::class, 'store']);
    Route::match(['put', 'patch'], '/groomers/{id}', [GroomerController::class, 'update']);
    Route::delete('/groomers/{id}', [GroomerController::class, 'destroy']);

    // Availability management
    Route::post('/availabilities', [AvailabilityController::class, 'store']);
    Route::match(['put', 'patch'], '/availabilities/{id}', [AvailabilityController::class, 'update']);
    Route::delete('/availabilities/{id}', [AvailabilityController::class, 'destroy']);

    // Customer Service Desk - Inquiries
    Route::get('/inquiries', [InquiryController::class, 'index']);
    Route::post('/inquiries', [InquiryController::class, 'store']);
    Route::get('/inquiries/{id}', [InquiryController::class, 'show']);
    Route::patch('/inquiries/{id}/reply', [InquiryController::class, 'reply']);

    // Customer Feedback
    Route::get('/feedback', [FeedbackController::class, 'index']);
    Route::post('/feedback', [FeedbackController::class, 'store']);
    Route::get('/feedback/{id}', [FeedbackController::class, 'show']);

    // Grooming Records
    Route::get('/grooming-records', [GroomingRecordController::class, 'index']);
    Route::post('/grooming-records', [GroomingRecordController::class, 'store']);
    Route::get('/grooming-records/{id}', [GroomingRecordController::class, 'show']);
    Route::patch('/grooming-records/{id}', [GroomingRecordController::class, 'update']);

});