<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Restaurant;
use Inertia\Inertia;
use Inertia\Response;

class PublicRestaurantController extends Controller
{
    public function show(string $slug): Response
    {
        $restaurant = Restaurant::query()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->with([
                'settings',
                'theme',

                'categories' => function ($query) {
                    $query
                        ->orderBy('sort_order')
                        ->orderBy('name');
                },

                'products' => function ($query) {
                    $query
                        ->where('is_available', true)
                        ->with([
                            'category:id,name',
                            'variants' => function ($variantQuery) {
                                $variantQuery
                                    ->orderBy('sort_order')
                                    ->orderBy('name');
                            },
                            'images' => function ($imageQuery) {
                                $imageQuery
                                    ->orderBy('sort_order')
                                    ->orderBy('created_at');
                            },
                        ])
                        ->orderBy('sort_order')
                        ->orderBy('name');
                },
            ])
            ->firstOrFail();

        return Inertia::render('storefront/show', [
            'restaurant' => $restaurant,
        ]);
    }
}
