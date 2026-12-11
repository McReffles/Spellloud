<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class RestaurantDeliveryZone extends Model
{
    use HasUuids;

    protected $fillable = [
        'restaurant_id',
        'branch_id',
        'name',
        'area',
        'delivery_fee',
        'minimum_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'area' => 'array',
            'delivery_fee' => 'decimal:2',
            'minimum_order' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function restaurant(): BelongsTo
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(RestaurantBranch::class, 'branch_id');
    }

}