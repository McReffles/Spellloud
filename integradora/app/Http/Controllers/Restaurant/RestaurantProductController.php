<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RestaurantProductController extends Controller
{
    /**
     * Mostrar los productos del restaurante.
     */
    public function index(Restaurant $restaurant)
    {
        $this->authorizeRestaurant($restaurant);

        $products = $restaurant->products()
            ->with([
                'category:id,name',
                'variants' => function ($query) {
                    $query->orderBy('sort_order')
                        ->orderBy('name');
                },
                'modifierGroups:id,name,is_required,min_selections,max_selections',
                'images' => function ($query) {
                    $query->orderBy('sort_order')
                        ->orderBy('created_at');
                },
            ])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        // Añadir explícitamente la URL de cada imagen.
        foreach ($products as $product) {
            foreach ($product->images as $image) {
                $image->append('url');
            }
        }

        $categories = $restaurant->categories()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name']);

        // Obtener los grupos de modificadores disponibles.
        $modifierGroups = $restaurant->modifierGroups()
            ->withCount('options')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'is_required',
                'min_selections',
                'max_selections',
                'sort_order',
            ]);

        return Inertia::render('restaurants/products', [
            'restaurant' => $restaurant,
            'products' => $products,
            'categories' => $categories,
            'modifierGroups' => $modifierGroups,
        ]);
    }

    /**
     * Crear un producto.
     */
    public function store(Request $request, Restaurant $restaurant)
    {
        $this->authorizeRestaurant($restaurant);

        $validated = $request->validate([
            'category_id' => [
                'nullable',
                'uuid',
                'exists:categories,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'description' => [
                'nullable',
                'string',
                'max:5000',
            ],
            'base_price' => [
                'required',
                'numeric',
                'min:0',
                'max:9999999999.99',
            ],
            'is_available' => [
                'sometimes',
                'boolean',
            ],
            'is_featured' => [
                'sometimes',
                'boolean',
            ],
            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],
            'modifier_group_ids' => [
                'sometimes',
                'array',
            ],
            'modifier_group_ids.*' => [
                'required',
                'uuid',
                'distinct',
            ],
        ]);

        $this->validateCategory(
            $restaurant,
            $validated['category_id'] ?? null
        );

        // Verificar que todos los grupos pertenezcan al restaurante.
        $this->validateModifierGroups(
            $restaurant,
            $validated['modifier_group_ids'] ?? []
        );

        // Retirar los IDs porque no son columnas de la tabla products.
        $productData = $validated;
        unset($productData['modifier_group_ids']);

        $product = $restaurant->products()->create([
            ...$productData,
            'slug' => $this->generateSlug(
                $restaurant,
                $validated['name']
            ),
            'base_price' => $validated['base_price'],
            'is_available' => $validated['is_available'] ?? true,
            'is_featured' => $validated['is_featured'] ?? false,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        // Relacionar los grupos seleccionados con el producto.
        $this->syncModifierGroups(
            $product,
            $validated['modifier_group_ids'] ?? []
        );

        return back()->with('success', 'Producto creado correctamente.');
    }

    /**
     * Actualizar un producto.
     */
    public function update(
        Request $request,
        Restaurant $restaurant,
        Product $product
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->ensureProductBelongsToRestaurant($restaurant, $product);

        $validated = $request->validate([
            'category_id' => [
                'nullable',
                'uuid',
                'exists:categories,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'description' => [
                'nullable',
                'string',
                'max:5000',
            ],
            'base_price' => [
                'required',
                'numeric',
                'min:0',
                'max:9999999999.99',
            ],
            'is_available' => [
                'sometimes',
                'boolean',
            ],
            'is_featured' => [
                'sometimes',
                'boolean',
            ],
            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],
            'modifier_group_ids' => [
                'sometimes',
                'array',
            ],
            'modifier_group_ids.*' => [
                'required',
                'uuid',
                'distinct',
            ],
        ]);

        $this->validateCategory(
            $restaurant,
            $validated['category_id'] ?? null
        );

        // Validar los grupos únicamente si se enviaron.
        if (array_key_exists('modifier_group_ids', $validated)) {
            $this->validateModifierGroups(
                $restaurant,
                $validated['modifier_group_ids']
            );
        }

        // Retirar los IDs porque no son columnas de la tabla products.
        $productData = $validated;
        unset($productData['modifier_group_ids']);

        $product->update([
            ...$productData,
            'slug' => $this->generateSlug(
                $restaurant,
                $validated['name'],
                $product->id
            ),
        ]);

        // Sincronizar solo cuando el formulario envía los grupos.
        // Así no se pierden al actualizar disponibilidad.
        if (array_key_exists('modifier_group_ids', $validated)) {
            $this->syncModifierGroups(
                $product,
                $validated['modifier_group_ids']
            );
        }

        return back()->with('success', 'Producto actualizado correctamente.');
    }

    /**
     * Eliminar un producto.
     */
    public function destroy(Restaurant $restaurant, Product $product)
    {
        $this->authorizeRestaurant($restaurant);
        $this->ensureProductBelongsToRestaurant($restaurant, $product);

        $product->delete();

        return back()->with('success', 'Producto eliminado correctamente.');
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
            'No tienes permisos para administrar los productos de este restaurante.'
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
     * Comprobar que la categoría pertenezca al mismo restaurante.
     */
    private function validateCategory(
        Restaurant $restaurant,
        ?string $categoryId
    ): void {
        if (!$categoryId) {
            return;
        }

        $belongsToRestaurant = $restaurant->categories()
            ->where('id', $categoryId)
            ->exists();

        abort_unless(
            $belongsToRestaurant,
            422,
            'La categoría seleccionada no pertenece a este restaurante.'
        );
    }

    /**
     * Validar que los grupos pertenezcan al restaurante.
     */
    private function validateModifierGroups(
        Restaurant $restaurant,
        array $groupIds
    ): void {
        if (empty($groupIds)) {
            return;
        }

        $validCount = $restaurant->modifierGroups()
            ->whereIn('id', $groupIds)
            ->count();

        abort_unless(
            $validCount === count($groupIds),
            422,
            'Uno o más grupos de modificadores no pertenecen a este restaurante.'
        );
    }

    /**
     * Sincronizar los grupos de modificadores del producto.
     */
    private function syncModifierGroups(
        Product $product,
        array $groupIds
    ): void {
        $syncData = [];

        foreach (array_values($groupIds) as $index => $groupId) {
            $syncData[$groupId] = [
                'sort_order' => $index,
            ];
        }

        $product->modifierGroups()->sync($syncData);
    }

    /**
     * Generar un slug único dentro del restaurante.
     */
    private function generateSlug(
        Restaurant $restaurant,
        string $name,
        ?string $ignoreProductId = null
    ): string {
        $baseSlug = Str::slug($name);

        if ($baseSlug === '') {
            $baseSlug = 'producto';
        }

        $slug = $baseSlug;
        $counter = 2;

        while (true) {
            $query = DB::table('products')
                ->where('restaurant_id', $restaurant->id)
                ->where('slug', $slug);

            if ($ignoreProductId) {
                $query->where('id', '!=', $ignoreProductId);
            }

            if (!$query->exists()) {
                return $slug;
            }

            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }
    }
}
