<?php

namespace App\Http\Controllers;

use App\Models\Restaurant;
use App\Models\RestaurantMember;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\RestaurantBranch;

class RestaurantController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('restaurants/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:255'],
        ]);

        DB::transaction(function () use ($request, $validated) {
            $baseSlug = Str::slug($validated['name']);

            if ($baseSlug === '') {
                $baseSlug = 'restaurante';
            }

            $slug = $baseSlug;
            $counter = 1;

            while (Restaurant::where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . $counter;
                $counter++;
            }

            $restaurant = Restaurant::create([
                'created_by' => $request->user()->id,
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'email' => $validated['email'] ?? null,
                'status' => 'draft',
            ]);

            RestaurantMember::create([
                'restaurant_id' => $restaurant->id,
                'user_id' => $request->user()->id,
                'role' => 'owner',
                'status' => 'active',
                'joined_at' => now(),
            ]);
        });

        return redirect()
            ->route('dashboard')
            ->with('success', 'Tu restaurante se creó correctamente.');
    }

    public function show(Request $request, string $restaurant): Response
    {
        // Buscar una membresía activa del usuario
        // para el restaurante solicitado.
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereHas('restaurant')
            ->firstOrFail();

        return Inertia::render('restaurants/admin', [
            'restaurant' => $membership->restaurant,
            'membership' => [
                'role' => $membership->role,
                'status' => $membership->status,
            ],
        ]);
    }

    public function edit(Request $request, string $restaurant): Response
    {
    $membership = $request->user()
        ->restaurantMemberships()
        ->with('restaurant')
        ->where('restaurant_id', $restaurant)
        ->where('status', 'active')
        ->whereIn('role', ['owner', 'manager'])
        ->whereHas('restaurant')
        ->firstOrFail();

    return Inertia::render('restaurants/settings', [
        'restaurant' => $membership->restaurant,
    ]);
    }

    public function update(Request $request, string $restaurant): RedirectResponse
    {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:255'],
            'currency' => [
                'required',
                'string',
                'size:3',
                'regex:/^[A-Z]{3}$/',
            ],
            'timezone' => ['required', 'timezone'],
        ]);

        $membership->restaurant->update($validated);

        return redirect()
            ->route('restaurants.settings.edit', $restaurant)
            ->with('success', 'La configuración se actualizó correctamente.');
    }
    
   public function operations(
    Request $request,
    string $restaurant,
    string $branch
    ): Response {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant.branches')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        return Inertia::render('restaurants/operations', [
            'restaurant' => $membership->restaurant,
            'branch' => $branchModel,
            'branches' => $membership->restaurant->branches,
            'openingHours' => $branchModel->openingHours()
                ->orderBy('day_of_week')
                ->get(),
            'deliveryZones' => $branchModel->deliveryZones()->get(),
        ]);
    }

    public function updateOpeningHours(
    Request $request,
    string $restaurant,
    string $branch
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        $validated = $request->validate([
            'hours' => ['required', 'array', 'size:7'],
            'hours.*.day_of_week' => [
                'required',
                'integer',
                'between:0,6',
                'distinct',
            ],
            'hours.*.is_closed' => ['required', 'boolean'],
            'hours.*.opens_at' => ['nullable', 'date_format:H:i'],
            'hours.*.closes_at' => ['nullable', 'date_format:H:i'],
        ]);

        foreach ($validated['hours'] as $hour) {
            if (
                !$hour['is_closed'] &&
                (empty($hour['opens_at']) || empty($hour['closes_at']))
            ) {
                return back()->withErrors([
                    'hours' => 'Debes indicar la hora de apertura y cierre para cada día abierto.',
                ]);
            }

            if (
                !$hour['is_closed'] &&
                $hour['opens_at'] >= $hour['closes_at']
            ) {
                return back()->withErrors([
                    'hours' => 'La hora de cierre debe ser posterior a la hora de apertura.',
                ]);
            }
        }

        DB::transaction(function () use ($validated, $branchModel, $membership) {
            foreach ($validated['hours'] as $hour) {
                $branchModel->openingHours()->updateOrCreate(
                    [
                        'day_of_week' => $hour['day_of_week'],
                    ],
                    [
                        'restaurant_id' => $membership->restaurant->id,
                        'opens_at' => $hour['is_closed'] ? null : $hour['opens_at'],
                        'closes_at' => $hour['is_closed'] ? null : $hour['closes_at'],
                        'is_closed' => $hour['is_closed'],
                    ]
                );
            }
        });

        return back()->with(
            'success',
            'Los horarios de la sucursal se actualizaron correctamente.'
        );
    }

    public function storeDeliveryZone(
        Request $request,
        string $restaurant,
        string $branch
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'delivery_fee' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'minimum_order' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'is_active' => ['required', 'boolean'],

            // GeoJSON
            'area' => ['required', 'array'],
            'area.type' => ['required', 'in:FeatureCollection'],
            'area.features' => ['required', 'array', 'min:1', 'max:20'],
            'area.features.*.type' => ['required', 'in:Feature'],
            'area.features.*.geometry' => ['required', 'array'],
            'area.features.*.geometry.type' => ['required', 'in:Polygon'],
            'area.features.*.geometry.coordinates' => ['required', 'array', 'min:1'],
            'area.features.*.geometry.coordinates.*' => ['required', 'array', 'min:4'],
            'area.features.*.geometry.coordinates.*.*' => ['required', 'array', 'min:2', 'max:3'],
            'area.features.*.geometry.coordinates.*.*.*' => ['required', 'numeric'],
        ]);

        $branchModel->deliveryZones()->create([
            ...$validated,
            'restaurant_id' => $membership->restaurant->id,
        ]);

        return back()->with(
            'success',
            'La zona de entrega se creó correctamente.'
        );
    }


    
public function updateDeliveryZone(
    Request $request,
    string $restaurant,
    string $branch,
    string $zone
): RedirectResponse {
    $membership = $request->user()
        ->restaurantMemberships()
        ->with('restaurant')
        ->where('restaurant_id', $restaurant)
        ->where('status', 'active')
        ->whereIn('role', ['owner', 'manager'])
        ->whereHas('restaurant')
        ->firstOrFail();

    $branchModel = $membership->restaurant
        ->branches()
        ->whereKey($branch)
        ->firstOrFail();

    $zoneModel = $branchModel->deliveryZones()
        ->whereKey($zone)
        ->firstOrFail();

    $validated = $request->validate([
        'name' => ['required', 'string', 'max:255'],
        'delivery_fee' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
        'minimum_order' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
        'is_active' => ['required', 'boolean'],

        // GeoJSON
        'area' => ['required', 'array'],
        'area.type' => ['required', 'in:FeatureCollection'],
        'area.features' => ['required', 'array', 'min:1', 'max:20'],
        'area.features.*.type' => ['required', 'in:Feature'],
        'area.features.*.geometry' => ['required', 'array'],
        'area.features.*.geometry.type' => ['required', 'in:Polygon'],
        'area.features.*.geometry.coordinates' => ['required', 'array', 'min:1'],
        'area.features.*.geometry.coordinates.*' => ['required', 'array', 'min:4'],
        'area.features.*.geometry.coordinates.*.*' => ['required', 'array', 'min:2', 'max:3'],
        'area.features.*.geometry.coordinates.*.*.*' => ['required', 'numeric'],
    ]);

    $zoneModel->update($validated);

    return back()->with(
        'success',
        'La zona de entrega se actualizó correctamente.'
    );
}



    public function destroyDeliveryZone(
    Request $request,
    string $restaurant,
    string $branch,
    string $zone
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        $branchModel->deliveryZones()
            ->whereKey($zone)
            ->firstOrFail()
            ->delete();

        return back()->with(
            'success',
            'La zona de entrega se eliminó correctamente.'
        );
    }


    
    public function updateLocation(
        Request $request,
        string $restaurant
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $validated = $request->validate([
            'latitude' => [
                'required',
                'numeric',
                'between:-90,90',
            ],
            'longitude' => [
                'required',
                'numeric',
                'between:-180,180',
            ],
        ]);

        $membership->restaurant->update($validated);

        return back()->with(
            'success',
            'La ubicación del restaurante se guardó correctamente.'
        );
    }

    public function branches(
    Request $request,
    string $restaurant
    ): Response {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant.branches')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branches = $membership->restaurant->branches()
            ->orderBy('created_at')
            ->get();

        // Primero intenta obtener la sucursal solicitada.
        $branch = null;

        if ($request->filled('branch')) {
            $branch = $branches->firstWhere('id', $request->query('branch'));
        }

        // Si no se indicó una sucursal válida, selecciona una activa.
        if (!$branch) {
            $branch = $branches->firstWhere('status', 'active')
                ?? $branches->first();
        }

        return Inertia::render('restaurants/branches', [
            'restaurant' => $membership->restaurant,
            'branches' => $branches,
            'selectedBranch' => $branch,
            'openingHours' => $branch
                ? $branch->openingHours()->orderBy('day_of_week')->get()
                : [],
            'deliveryZones' => $branch
                ? $branch->deliveryZones()->get()
                : [],
            'deliveryRateTiers' => $branch
            ? $branch->deliveryRateTiers()
                ->orderBy('min_distance_km')
                ->get()
            : [],
            'deliveryRateTiers' => $branch
            ? $branch->deliveryRateTiers()
                ->orderBy('min_distance_km')
                ->get()
            : [],
        ]);


    }

    public function storeBranch(
        Request $request,
        string $restaurant
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ]);

        $membership->restaurant->branches()->create($validated);

        return back()->with('success', 'La sucursal se creó correctamente.');
    }

    public function updateBranch(
    Request $request,
    string $restaurant,
    string $branch
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ]);

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        $branchModel->update($validated);

        return back()->with('success', 'La sucursal se actualizó correctamente.');
    }


    public function updateBranchStatus(
    Request $request,
    string $restaurant,
    string $branch
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        $branchModel->update($validated);

        return back()->with('success', 'El estado de la sucursal se actualizó correctamente.');
    }


    public function operationsIndex(
    Request $request,
    string $restaurant
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant.branches')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branch = $membership->restaurant->branches()
            ->where('status', 'active')
            ->orderBy('created_at')
            ->first();

        if (!$branch) {
            return redirect()->route('restaurants.branches', $restaurant)
                ->with('error', 'Primero debes crear una sucursal activa.');
        }

        return redirect()->route('restaurants.branches.operations', [
            'restaurant' => $restaurant,
            'branch' => $branch->id,
        ]);
    }


    public function updateBranchLocation(
    Request $request,
    string $restaurant,
    string $branch
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $branchModel = $membership->restaurant
            ->branches()
            ->whereKey($branch)
            ->firstOrFail();

        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $branchModel->update($validated);

        return back()->with(
            'success',
            'La ubicación de la sucursal se guardó correctamente.'
        );
    }

    //GUARDADO DE AREAS DE SUCURSALES
    private function validateDeliveryZoneArea(Request $request): array
    {
        $validated = $request->validate([
            'area' => [
                'required',
                'array',
                function ($attribute, $value, $fail) {
                    if (($value['type'] ?? null) !== 'FeatureCollection') {
                        $fail('El área debe ser un GeoJSON FeatureCollection.');
                        return;
                    }

                    $features = $value['features'] ?? null;

                    if (!is_array($features) || count($features) === 0) {
                        $fail('La zona debe contener al menos un polígono.');
                        return;
                    }

                    foreach ($features as $feature) {
                        if (
                            !is_array($feature) ||
                            ($feature['type'] ?? null) !== 'Feature' ||
                            !is_array($feature['geometry'] ?? null) ||
                            ($feature['geometry']['type'] ?? null) !== 'Polygon'
                        ) {
                            $fail('Cada elemento debe ser un polígono GeoJSON válido.');
                            return;
                        }

                        $rings = $feature['geometry']['coordinates'] ?? null;

                        if (!is_array($rings) || count($rings) === 0) {
                            $fail('El polígono no contiene coordenadas.');
                            return;
                        }

                        foreach ($rings as $ring) {
                            if (!is_array($ring) || count($ring) < 4) {
                                $fail('Cada anillo debe tener al menos cuatro coordenadas.');
                                return;
                            }

                            $points = [];

                            foreach ($ring as $coordinate) {
                                if (
                                    !is_array($coordinate) ||
                                    count($coordinate) < 2 ||
                                    !is_numeric($coordinate[0]) ||
                                    !is_numeric($coordinate[1])
                                ) {
                                    $fail('Las coordenadas del polígono no son válidas.');
                                    return;
                                }

                                $longitude = (float) $coordinate[0];
                                $latitude = (float) $coordinate[1];

                                if (
                                    $longitude < -180 ||
                                    $longitude > 180 ||
                                    $latitude < -90 ||
                                    $latitude > 90
                                ) {
                                    $fail('Una coordenada está fuera de los límites geográficos.');
                                    return;
                                }

                                $points[] = [$longitude, $latitude];
                            }

                            $first = $points[0];
                            $last = $points[count($points) - 1];

                            if ($first !== $last) {
                                $fail('El polígono debe tener su anillo cerrado.');
                                return;
                            }
                        }
                    }
                },
            ],
        ]);

        return $validated['area'];
    }

            public function storeDeliveryRateTier(
            Request $request,
            string $restaurant,
            string $branch
        ): RedirectResponse {
            $membership = $request->user()
                ->restaurantMemberships()
                ->where('restaurant_id', $restaurant)
                ->where('status', 'active')
                ->whereIn('role', ['owner', 'manager'])
                ->whereHas('restaurant')
                ->firstOrFail();

            $branchModel = $membership->restaurant
                ->branches()
                ->whereKey($branch)
                ->firstOrFail();

            $validated = $request->validate([
                'min_distance_km' => ['required', 'numeric', 'min:0', 'max:999999'],
                'max_distance_km' => [
                    'nullable',
                    'numeric',
                    'gt:min_distance_km',
                    'max:999999',
                ],
                'delivery_fee' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
                'is_active' => ['required', 'boolean'],
            ]);

            $min = (float) $validated['min_distance_km'];
            $max = isset($validated['max_distance_km'])
                ? (float) $validated['max_distance_km']
                : null;

            $overlap = $branchModel->deliveryRateTiers()
                ->where('min_distance_km', '<', $max ?? PHP_FLOAT_MAX)
                ->where(function ($query) use ($min) {
                    $query->whereNull('max_distance_km')
                        ->orWhere('max_distance_km', '>', $min);
                })
                ->exists();

            if ($overlap) {
                return back()->withErrors([
                    'min_distance_km' => 'Este rango se superpone con otra tarifa existente.',
                ]);
            }

            $branchModel->deliveryRateTiers()->create([
                ...$validated,
                'restaurant_id' => $membership->restaurant->id,
                'sort_order' => $branchModel->deliveryRateTiers()->count(),
            ]);

            return back()->with(
                'success',
                'La tarifa de entrega se creó correctamente.'
            );
        }

        public function updateDeliveryRateTier(
            Request $request,
            string $restaurant,
            string $branch,
            string $tier
        ): RedirectResponse {
            $membership = $request->user()
                ->restaurantMemberships()
                ->where('restaurant_id', $restaurant)
                ->where('status', 'active')
                ->whereIn('role', ['owner', 'manager'])
                ->whereHas('restaurant')
                ->firstOrFail();

            $branchModel = $membership->restaurant
                ->branches()
                ->whereKey($branch)
                ->firstOrFail();

            $tierModel = $branchModel->deliveryRateTiers()
                ->whereKey($tier)
                ->firstOrFail();

            $validated = $request->validate([
                'min_distance_km' => ['required', 'numeric', 'min:0', 'max:999999'],
                'max_distance_km' => [
                    'nullable',
                    'numeric',
                    'gt:min_distance_km',
                    'max:999999',
                ],
                'delivery_fee' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
                'is_active' => ['required', 'boolean'],
            ]);

            $min = (float) $validated['min_distance_km'];
            $max = isset($validated['max_distance_km'])
                ? (float) $validated['max_distance_km']
                : null;

            $overlap = $branchModel->deliveryRateTiers()
                ->whereKeyNot($tierModel->id)
                ->where('min_distance_km', '<', $max ?? PHP_FLOAT_MAX)
                ->where(function ($query) use ($min) {
                    $query->whereNull('max_distance_km')
                        ->orWhere('max_distance_km', '>', $min);
                })
                ->exists();

            if ($overlap) {
                return back()->withErrors([
                    'min_distance_km' => 'Este rango se superpone con otra tarifa existente.',
                ]);
            }

            $tierModel->update($validated);

            return back()->with(
                'success',
                'La tarifa de entrega se actualizó correctamente.'
            );
        }


        public function destroyDeliveryRateTier(
            Request $request,
            string $restaurant,
            string $branch,
            string $tier
        ): RedirectResponse {
            $membership = $request->user()
                ->restaurantMemberships()
                ->where('restaurant_id', $restaurant)
                ->where('status', 'active')
                ->whereIn('role', ['owner', 'manager'])
                ->whereHas('restaurant')
                ->firstOrFail();

            $branchModel = $membership->restaurant
                ->branches()
                ->whereKey($branch)
                ->firstOrFail();

            $branchModel->deliveryRateTiers()
                ->whereKey($tier)
                ->firstOrFail()
                ->delete();

            return back()->with(
                'success',
                'La tarifa de entrega se eliminó correctamente.'
            );
        }

}
