<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Restaurant;
use Illuminate\Http\Request;

class RestaurantProductVariantController extends Controller
{
    /**
     * Crear una variante para un producto.
     */
    public function store(
        Request $request,
        Restaurant $restaurant,
        Product $product
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->ensureProductBelongsToRestaurant($restaurant, $product);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'price' => [
                'required',
                'numeric',
                'min:0',
                'max:9999999999.99',
            ],
            'is_available' => [
                'sometimes',
                'boolean',
            ],
            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],
        ]);

        $product->variants()->create([
            ...$validated,
            'is_available' => $validated['is_available'] ?? true,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return back()->with(
            'success',
            'Variante creada correctamente.'
        );
    }

    /**
     * Actualizar una variante.
     */
    public function update(
        Request $request,
        Restaurant $restaurant,
        Product $product,
        ProductVariant $variant
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->ensureProductBelongsToRestaurant($restaurant, $product);
        $this->ensureVariantBelongsToProduct($product, $variant);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'price' => [
                'required',
                'numeric',
                'min:0',
                'max:9999999999.99',
            ],
            'is_available' => [
                'sometimes',
                'boolean',
            ],
            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],
        ]);

        $variant->update($validated);

        return back()->with(
            'success',
            'Variante actualizada correctamente.'
        );
    }

    /**
     * Eliminar una variante.
     */
    public function destroy(
        Restaurant $restaurant,
        Product $product,
        ProductVariant $variant
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->ensureProductBelongsToRestaurant($restaurant, $product);
        $this->ensureVariantBelongsToProduct($product, $variant);

        $variant->delete();

        return back()->with(
            'success',
            'Variante eliminada correctamente.'
        );
    }

    /**
     * Comprobar permisos administrativos.
     */
    private function authorizeRestaurant(Restaurant $restaurant): void
    {
        $membership = $restaurant->members()
            ->where('user_id', auth()->id())
            ->where('status', 'active')
            ->first();

        abort_unless(
            $membership &&
            in_array($membership->role, ['owner', 'manager'], true),
            403,
            'No tienes permisos para administrar las variantes.'
        );
    }

    /**
     * Comprobar que el producto pertenezca al restaurante.
     */
    private function ensureProductBelongsToRestaurant(
        Restaurant $restaurant,
        Product $product
    ): void {
        abort_unless(
            $product->restaurant_id === $restaurant->id,
            404
        );
    }

    /**
     * Comprobar que la variante pertenezca al producto.
     */
    private function ensureVariantBelongsToProduct(
        Product $product,
        ProductVariant $variant
    ): void {
        abort_unless(
            $variant->product_id === $product->id,
            404
        );
    }
}
