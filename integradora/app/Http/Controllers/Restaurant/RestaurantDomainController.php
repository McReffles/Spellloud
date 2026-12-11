<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class RestaurantDomainController extends Controller
{
    /**
     * Mostrar los dominios del restaurante.
     */
    public function index(
        Request $request,
        string $restaurant
    ): Response {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $restaurantModel = $membership->restaurant;

        return Inertia::render('restaurants/domains', [
            'restaurant' => $restaurantModel,
            'domains' => $restaurantModel->domains()
                ->orderByDesc('is_primary')
                ->orderByDesc('created_at')
                ->get(),
        ]);
    }

    /**
     * Registrar un dominio.
     */
    public function store(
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
            'hostname' => [
                'required',
                'string',
                'max:253',
                'regex:/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i',
                Rule::unique('restaurant_domains', 'hostname'),
            ],
            'type' => [
                'required',
                Rule::in(['platform_subdomain', 'custom']),
            ],
        ]);

        $hostname = strtolower(trim($validated['hostname']));

        $membership->restaurant->domains()->create([
            'hostname' => $hostname,
            'type' => $validated['type'],
            'verification_status' => 'pending',
            'verification_token' => $validated['type'] === 'custom'
                ? Str::random(48)
                : null,
            'verified_at' => null,
            'is_primary' => false,
        ]);

        return back()->with(
            'success',
            'El dominio se registró correctamente. Está pendiente de verificación.'
        );
    }

    /**
     * Generar un nuevo token de verificación DNS.
     */
    public function regenerateVerificationToken(
        Request $request,
        string $restaurant,
        string $domain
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

        $domainModel = $restaurantModel->domains()
            ->whereKey($domain)
            ->firstOrFail();

        if ($domainModel->type !== 'custom') {
            return back()->with(
                'error',
                'La verificación DNS solo aplica a dominios personalizados.'
            );
        }

        $domainModel->update([
            'verification_token' => Str::random(48),
            'verification_status' => 'pending',
            'verified_at' => null,
            'is_primary' => false,
        ]);

        return back()->with(
            'success',
            'Se generó un nuevo token de verificación.'
        );
    }

    
    public function verificationPage(
        Request $request,
        string $restaurant,
        string $domain
    ): Response {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $restaurantModel = $membership->restaurant;

        $domainModel = $restaurantModel->domains()
            ->whereKey($domain)
            ->firstOrFail();

        if ($domainModel->type !== 'custom') {
            abort(404);
        }

        return Inertia::render('restaurants/domain-verification', [
            'restaurant' => $restaurantModel,
            'domain' => $domainModel,
        ]);
    }




    public function verifyDns(
        Request $request,
        string $restaurant,
        string $domain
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

        $domainModel = $restaurantModel->domains()
            ->whereKey($domain)
            ->firstOrFail();

        if ($domainModel->type !== 'custom') {
            return back()->with(
                'error',
                'La verificación DNS solo aplica a dominios personalizados.'
            );
        }

        if (empty($domainModel->verification_token)) {
            return back()->with(
                'error',
                'Este dominio no tiene un token de verificación. Genera uno nuevo.'
            );
        }

        // Nombre del registro TXT que debe consultar Laravel.
        $recordName = '_spellloud-verification.' . $domainModel->hostname;

        // Valor que debe existir en el registro TXT.
        $expectedValue = 'spellloud-verification=' . $domainModel->verification_token;

        // Consultar los registros TXT publicados en DNS.
        $records = @dns_get_record($recordName, DNS_TXT);

        if ($records === false || empty($records)) {
            return back()->with(
                'error',
                'No encontramos el registro TXT. Comprueba la configuración DNS y vuelve a intentarlo.'
            );
        }

        $verified = false;

        foreach ($records as $record) {
            $txtValue = $record['txt'] ?? '';

            // Algunos registros TXT pueden aparecer divididos en fragmentos.
            if (!empty($record['entries']) && is_array($record['entries'])) {
                $txtValue = implode('', $record['entries']);
            }

            if (hash_equals($expectedValue, $txtValue)) {
                $verified = true;
                break;
            }
        }

        if (!$verified) {
            return back()->with(
                'error',
                'El registro TXT existe, pero su contenido no coincide con el token de Spellloud.'
            );
        }

        $domainModel->update([
            'verification_status' => 'verified',
            'verified_at' => now(),
        ]);

        return back()->with(
            'success',
            '¡Dominio verificado correctamente! Ya puedes establecerlo como principal.'
        );
    }

    /**
     * Establecer un dominio verificado como principal.
     */
    public function setPrimary(
        Request $request,
        string $restaurant,
        string $domain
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

        $domainModel = $restaurantModel->domains()
            ->whereKey($domain)
            ->firstOrFail();

        if ($domainModel->verification_status !== 'verified') {
            return back()->with(
                'error',
                'Primero debes verificar la propiedad de este dominio.'
            );
        }

        $restaurantModel->domains()
            ->where('is_primary', true)
            ->update(['is_primary' => false]);

        $domainModel->update([
            'is_primary' => true,
        ]);

        return back()->with(
            'success',
            'El dominio principal se actualizó correctamente.'
        );
    }

    /**
     * Eliminar un dominio.
     */
    public function destroy(
        Request $request,
        string $restaurant,
        string $domain
    ): RedirectResponse {
        $membership = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('restaurant_id', $restaurant)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->whereHas('restaurant')
            ->firstOrFail();

        $domainModel = $membership->restaurant->domains()
            ->whereKey($domain)
            ->firstOrFail();

        $domainModel->delete();

        return back()->with(
            'success',
            'El dominio se eliminó correctamente.'
        );
    }
}
