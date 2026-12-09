<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GroomingRecord extends Model
{
    protected $fillable = [
        'appointment_id',
        'pet_id',
        'groomer_profile_id',
        'services_performed',
        'notes',
        'grooming_date',
        'before_photo',
        'after_photo',
    ];

    protected function casts(): array
    {
        return [
            'grooming_date' => 'date',
        ];
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function groomerProfile(): BelongsTo
    {
        return $this->belongsTo(GroomerProfile::class);
    }
}