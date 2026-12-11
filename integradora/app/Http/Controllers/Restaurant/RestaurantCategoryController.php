<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RestaurantCategoryController extends Controller
{
    /**
     * Mostrar las categorías de un restaurante.
     */
    public function index(Restaurant $restaurant)
    {
        $this->authorizeRestaurant($restaurant);

        $categories = $restaurant->categories()
            ->withCount('products')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('restaurants/categories', [
            'restaurant' => $restaurant,
            'categories' => $categories,
        ]);
    }

    /**
     * Crear una categoría.
     */
    public function store(Request $request, Restaurant $restaurant)
    {
        $this->authorizeRestaurant($restaurant);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $restaurant->categories()->create([
            ...$validated,
            'slug' => $this->generateSlug($restaurant, $validated['name']),
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', 'Categoría creada correctamente.');
    }

    /**
     * Actualizar una categoría.
     */
    public function update(
        Request $request,
        Restaurant $restaurant,
        Category $category
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->ensureCategoryBelongsToRestaurant($restaurant, $category);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'sort_order' => [
                'sometimes',
                'integer',
                'min:0',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $category->update([
            ...$validated,
            'slug' => $this->generateSlug(
                $restaurant,
                $validated['name'],
                $category->id
            ),
        ]);

        return back()->with('success', 'Categoría actualizada correctamente.');
    }

    /**
     * Eliminar una categoría.
     */
    public function destroy(Restaurant $restaurant, Category $category)
    {
        $this->authorizeRestaurant($restaurant);
        $this->ensureCategoryBelongsToRestaurant($restaurant, $category);

        // No permitir eliminar categorías que todavía tengan productos.
        // Consultamos directamente la tabla para incluir productos eliminados
        // lógicamente que todavía conservan esta categoría.
        $hasProducts = DB::table('products')
            ->where('category_id', $category->id)
            ->exists();

        if ($hasProducts) {
            return back()->withErrors([
                'category' => 'No puedes eliminar esta categoría porque tiene productos asociados. Reasigna primero esos productos.',
            ]);
        }

        $category->delete();

        return back()->with('success', 'Categoría eliminada correctamente.');
    }

    /**
     * Comprobar que el usuario tenga acceso administrativo al restaurante.
     */
    private function authorizeRestaurant(Restaurant $restaurant): void
    {
        $membership = $restaurant->members()
            ->where('user_id', auth()->id())
            ->where('status', 'active')
            ->first();

        abort_unless(
            $membership && in_array($membership->role, ['owner', 'manager'], true),
            403,
            'No tienes permisos para administrar las categorías de este restaurante.'
        );
    }

    /**
     * Evitar que se manipulen categorías pertenecientes a otro restaurante.
     */
    private function ensureCategoryBelongsToRestaurant(
        Restaurant $restaurant,
        Category $category
    ): void {
        abort_unless(
            $category->restaurant_id === $restaurant->id,
            404
        );
    }

    /**
     * Generar un slug único dentro del restaurante.
     */
    private function generateSlug(
        Restaurant $restaurant,
        string $name,
        ?string $ignoreCategoryId = null
    ): string {
        $baseSlug = Str::slug($name);

        if ($baseSlug === '') {
            $baseSlug = 'categoria';
        }

        $slug = $baseSlug;
        $counter = 2;

        while (true) {
            $query = DB::table('categories')
                ->where('restaurant_id', $restaurant->id)
                ->where('slug', $slug);

            if ($ignoreCategoryId) {
                $query->where('id', '!=', $ignoreCategoryId);
            }

            if (!$query->exists()) {
                return $slug;
            }

            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }
    }
}
