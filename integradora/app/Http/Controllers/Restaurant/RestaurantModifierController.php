<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use App\Models\Restaurant;
use App\Models\ModifierGroup;
use App\Models\ModifierOption;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RestaurantModifierController extends Controller
{
    /**
     * Verifica que el usuario sea owner o manager activo.
     */
    private function authorizeRestaurant(Restaurant $restaurant): void
    {
        $authorized = $restaurant->members()
            ->where('user_id', auth()->id())
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->exists();

        abort_unless($authorized, 403);
    }

    /**
     * Verifica que el grupo pertenezca al restaurante.
     */
    private function authorizeGroup(
        Restaurant $restaurant,
        ModifierGroup $group
    ): void {
        abort_unless(
            $restaurant->modifierGroups()
                ->whereKey($group->id)
                ->exists(),
            404
        );
    }

    /**
     * Verifica que la opción pertenezca al grupo.
     */
    private function authorizeOption(
        ModifierGroup $group,
        ModifierOption $option
    ): void {
        abort_unless(
            $group->options()->whereKey($option->id)->exists(),
            404
        );
    }

    /**
     * Mostrar grupos y opciones.
     */
    public function index(Restaurant $restaurant)
    {
        $this->authorizeRestaurant($restaurant);

        $groups = $restaurant->modifierGroups()
            ->with([
                'options' => function ($query) {
                    $query->orderBy('sort_order')
                        ->orderBy('name');
                },
            ])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return Inertia::render('restaurants/modifiers', [
            'restaurant' => $restaurant,
            'groups' => $groups,
        ]);
    }

    /**
     * Crear grupo.
     */
    public function store(Request $request, Restaurant $restaurant)
    {
        $this->authorizeRestaurant($restaurant);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'is_required' => ['required', 'boolean'],
            'min_selections' => ['required', 'integer', 'min:0'],
            'max_selections' => ['required', 'integer', 'min:1'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        if ($validated['max_selections'] < $validated['min_selections']) {
            return back()->withErrors([
                'max_selections' => 'El máximo no puede ser menor que el mínimo.',
            ])->withInput();
        }

        if ($validated['is_required'] && $validated['min_selections'] < 1) {
            return back()->withErrors([
                'min_selections' => 'Un grupo obligatorio debe tener un mínimo de una selección.',
            ])->withInput();
        }

        $restaurant->modifierGroups()->create($validated);

        return back()->with('success', 'Grupo creado correctamente.');
    }

    /**
     * Actualizar grupo.
     */
    public function update(
        Request $request,
        Restaurant $restaurant,
        ModifierGroup $group
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->authorizeGroup($restaurant, $group);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'is_required' => ['required', 'boolean'],
            'min_selections' => ['required', 'integer', 'min:0'],
            'max_selections' => ['required', 'integer', 'min:1'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        if ($validated['max_selections'] < $validated['min_selections']) {
            return back()->withErrors([
                'max_selections' => 'El máximo no puede ser menor que el mínimo.',
            ])->withInput();
        }

        if ($validated['is_required'] && $validated['min_selections'] < 1) {
            return back()->withErrors([
                'min_selections' => 'Un grupo obligatorio debe tener un mínimo de una selección.',
            ])->withInput();
        }

        $group->update($validated);

        return back()->with('success', 'Grupo actualizado correctamente.');
    }

    /**
     * Eliminar grupo.
     */
    public function destroy(
        Restaurant $restaurant,
        ModifierGroup $group
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->authorizeGroup($restaurant, $group);

        $group->delete();

        return back()->with('success', 'Grupo eliminado correctamente.');
    }

    /**
     * Crear opción dentro de un grupo.
     */
    public function storeOption(
        Request $request,
        Restaurant $restaurant,
        ModifierGroup $group
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->authorizeGroup($restaurant, $group);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'price_delta' => ['required', 'numeric', 'between:-999999.99,999999.99'],
            'is_available' => ['required', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $group->options()->create($validated);

        return back()->with('success', 'Opción creada correctamente.');
    }

    /**
     * Actualizar opción.
     */
    public function updateOption(
        Request $request,
        Restaurant $restaurant,
        ModifierGroup $group,
        ModifierOption $option
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->authorizeGroup($restaurant, $group);
        $this->authorizeOption($group, $option);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'price_delta' => ['required', 'numeric', 'between:-999999.99,999999.99'],
            'is_available' => ['required', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $option->update($validated);

        return back()->with('success', 'Opción actualizada correctamente.');
    }

    /**
     * Eliminar opción.
     */
    public function destroyOption(
        Restaurant $restaurant,
        ModifierGroup $group,
        ModifierOption $option
    ) {
        $this->authorizeRestaurant($restaurant);
        $this->authorizeGroup($restaurant, $group);
        $this->authorizeOption($group, $option);

        $option->delete();

        return back()->with('success', 'Opción eliminada correctamente.');
    }
}
