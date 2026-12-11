<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;


class ProductImageController extends Controller
{

    protected $appends = ['url'];

    public function getUrlAttribute(): string
    {
        return Storage::disk('public')->url($this->path);
    }

    private function authorizeCatalog(Restaurant $restaurant): void
    {
        $authorized = $restaurant->members()
            ->where('user_id', auth()->id())
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->exists();

        abort_unless($authorized, 403);
    }

    /**
     * Comprueba que el producto pertenezca al restaurante.
     */
    private function findProduct(
        Restaurant $restaurant,
        Product $product
    ): void {
        abort_unless(
            $product->restaurant_id === $restaurant->id,
            404
        );
    }

    /**
     * Subir una o varias imágenes.
     */
    public function store(
        Request $request,
        Restaurant $restaurant,
        Product $product
    ) {
        $this->authorizeCatalog($restaurant);
        $this->findProduct($restaurant, $product);

        $validated = $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $storedPaths = [];

        try {
            DB::transaction(function () use (
                $validated,
                $product,
                $restaurant,
                &$storedPaths
            ) {
                $hasPrimary = $product->images()
                    ->lockForUpdate()
                    ->where('is_primary', true)
                    ->exists();

                $sortOrder = (int) $product->images()
                    ->max('sort_order');

                foreach ($validated['images'] as $index => $file) {
                    $path = $file->store(
                        "restaurants/{$restaurant->id}/products/{$product->id}",
                        'public'
                    );

                    if (!$path) {
                        throw new \RuntimeException(
                            'No se pudo guardar una imagen.'
                        );
                    }

                    $storedPaths[] = $path;

                    $product->images()->create([
                        'path' => $path,
                        'alt_text' => $validated['alt_text'] ?? null,
                        'is_primary' => !$hasPrimary && $index === 0,
                        'sort_order' => ++$sortOrder,
                    ]);

                    if ($index === 0) {
                        $hasPrimary = true;
                    }
                }
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);

            throw $exception;
        }

        return back()->with('success', 'Imágenes subidas correctamente.');
    }

    /**
     * Actualizar información o seleccionar imagen principal.
     */
    public function update(
        Request $request,
        Restaurant $restaurant,
        Product $product,
        ProductImage $image
    ) {
        $this->authorizeCatalog($restaurant);
        $this->findProduct($restaurant, $product);

        abort_unless(
            $image->product_id === $product->id,
            404
        );

        $validated = $request->validate([
            'alt_text' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['required', 'integer', 'min:0'],
            'is_primary' => ['required', 'boolean'],
        ]);

        DB::transaction(function () use (
            $image,
            $product,
            $validated
        ) {
            if ($validated['is_primary']) {
                $product->images()
                    ->where('id', '!=', $image->id)
                    ->update(['is_primary' => false]);
            }

            $image->update($validated);
        });

        return back()->with('success', 'Imagen actualizada correctamente.');
    }

    /**
     * Eliminar una imagen.
     */
    public function destroy(
        Restaurant $restaurant,
        Product $product,
        ProductImage $image
    ) {
        $this->authorizeCatalog($restaurant);
        $this->findProduct($restaurant, $product);

        abort_unless(
            $image->product_id === $product->id,
            404
        );

        $path = $image->path;

        DB::transaction(function () use ($image, $product) {
            $wasPrimary = $image->is_primary;

            $image->delete();

            if ($wasPrimary) {
                $nextImage = $product->images()
                    ->orderBy('sort_order')
                    ->orderBy('created_at')
                    ->first();

                if ($nextImage) {
                    $nextImage->update([
                        'is_primary' => true,
                    ]);
                }
            }
        });

        Storage::disk('public')->delete($path);

        return back()->with('success', 'Imagen eliminada correctamente.');
    }
}
