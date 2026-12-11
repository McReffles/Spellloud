<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class RestaurantPublicationController extends Controller
{
    /**
     * Publicar el sitio del restaurante.
     */
    public function publish(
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

        $restaurantModel = $membership->restaurant;

        if ($restaurantModel->status === 'active') {
            return back()->with(
                'success',
                'El sitio de este restaurante ya está publicado.'
            );
        }

        if ($restaurantModel->status !== 'draft') {
            return back()->with(
                'error',
                'Este restaurante no puede publicarse desde su estado actual.'
            );
        }

        $restaurantModel->update([
            'status' => 'active',
        ]);

        return back()->with(
            'success',
            '¡Tu sitio ya está publicado! Los clientes pueden visitarlo.'
        );
    }

    /**
     * Retirar la publicación del sitio.
     */
    public function unpublish(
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

        $restaurantModel = $membership->restaurant;

        if ($restaurantModel->status === 'draft') {
            return back()->with(
                'success',
                'El sitio ya se encuentra en borrador.'
            );
        }

        if ($restaurantModel->status !== 'active') {
            return back()->with(
                'error',
                'Este restaurante no puede retirarse de publicación desde su estado actual.'
            );
        }

        $restaurantModel->update([
            'status' => 'draft',
        ]);

        return back()->with(
            'success',
            'El sitio se retiró de publicación y ahora está en borrador.'
        );
    }
}
