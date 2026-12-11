<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;



class RestaurantBranch extends Model
{
    use HasUuids;

    protected $fillable = [
        'restaurant_id',
        'name',
        'address',
        'phone',
        'email',
        'latitude',
        'longitude',
        'status',
    ];

    public function deliveryRateTiers(): HasMany
    {
        return $this->hasMany(
            RestaurantDeliveryRateTier::class,
            'branch_id'
        );
    }

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public function restaurant(): BelongsTo
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function deliveryZones(): HasMany
    {
        return $this->hasMany(RestaurantDeliveryZone::class, 'branch_id');
    }


    public function openingHours(): HasMany
    {
        return $this->hasMany(RestaurantOpeningHour::class, 'branch_id');
    }



}
