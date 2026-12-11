<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class RestaurantSiteController extends Controller
{
    /**
     * Mostrar el editor del sitio público.
     */
    public function edit(
        Request $request,
        string $restaurant
    ): Response {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with(['restaurant.theme'])
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $restaurantModel = $membership->restaurant;

        $theme = $restaurantModel->theme()->firstOrCreate(
            ['restaurant_id' => $restaurantModel->id],
            [
                'theme' => 'default',
                'configuration' => [],
            ]
        );

        return Inertia::render('restaurants/site', [
            'restaurant' => $restaurantModel,
            'theme' => $theme,
        ]);
    }

    /**
     * Guardar la personalización del sitio público.
     */
    public function update(
        Request $request,
        string $restaurant
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $validated = $request->validate([
            'theme' => [
                'required',
                'string',
                'max:50',
            ],
            'configuration' => [
                'required',
                'array',
            ],
            'custom_css' => [
                'nullable',
                'string',
                'max:20000',
            ],
        ]);

        $membership->restaurant->theme()->updateOrCreate(
            [
                'restaurant_id' => $membership->restaurant->id,
            ],
            $validated
        );

        return redirect()
            ->route('restaurants.site.edit', $restaurant)
            ->with('success', 'El diseño del sitio se guardó correctamente.');
    }
}
