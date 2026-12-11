<?php

use App\Http\Controllers\RestaurantController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DeliveryQuoteController;
use App\Http\Controllers\Restaurant\RestaurantStaffController;
use App\Http\Controllers\Restaurant\RestaurantCategoryController;
use App\Http\Controllers\Restaurant\RestaurantProductController;
use App\Http\Controllers\Restaurant\RestaurantProductVariantController;
use App\Http\Controllers\Restaurant\ProductImageController;
use App\Http\Controllers\Restaurant\RestaurantModifierController;
use App\Http\Controllers\Restaurant\RestaurantSiteController;
use App\Http\Controllers\Storefront\PublicRestaurantController;
use App\Http\Controllers\Restaurant\RestaurantPublicationController;
use App\Http\Controllers\Restaurant\RestaurantDomainController;


Route::inertia('/', 'welcome')->name('home');



Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard', function (Request $request) {
        $memberships = $request->user()
            ->restaurantMemberships()
            ->with('restaurant')
            ->where('status', 'active')
            ->whereHas('restaurant')
            ->get();

        return Inertia::render('dashboard', [
            'memberships' => $memberships,
        ]);
    })->name('dashboard');

    Route::get('/restaurants/create', [
        RestaurantController::class,
        'create',
    ])->name('restaurants.create');

    Route::post('/restaurants', [
        RestaurantController::class,
        'store',
    ])->name('restaurants.store');

    Route::get('/restaurants/{restaurants}/admin', [
        RestaurantController::class,
        'show',
    ])->name('restaurants.admin');

    Route::get('/restaurants/{restaurants}/settings', [
        RestaurantController::class,
        'edit',
    ])->name('restaurants.settings.edit');

    Route::put('/restaurants/{restaurants}/settings', [
        RestaurantController::class,
        'update',
    ])->name('restaurants.settings.update');

    //------------------------------------------------

   // Entrada general de operaciones: redirige a la sucursal principal.
    Route::get(
        '/restaurants/{restaurant}/operations',
        [RestaurantController::class, 'operationsIndex']
    )->name('restaurants.operations');

    // Operaciones de una sucursal específica.
    Route::get(
        '/restaurants/{restaurant}/branches/{branch}/operations',
        [RestaurantController::class, 'operations']
    )->name('restaurants.branches.operations');

    // Horarios.
    Route::put(
        '/restaurants/{restaurant}/branches/{branch}/operations/hours',
        [RestaurantController::class, 'updateOpeningHours']
    )->name('restaurants.branches.operations.hours.update');

    // Zonas de entrega.
    Route::post(
        '/restaurants/{restaurant}/branches/{branch}/operations/zones',
        [RestaurantController::class, 'storeDeliveryZone']
    )->name('restaurants.branches.operations.zones.store');

    Route::put(
        '/restaurants/{restaurant}/branches/{branch}/operations/zones/{zone}',
        [RestaurantController::class, 'updateDeliveryZone']
    )->name('restaurants.branches.operations.zones.update');

    Route::delete(
        '/restaurants/{restaurant}/branches/{branch}/operations/zones/{zone}',
        [RestaurantController::class, 'destroyDeliveryZone']
    )->name('restaurants.branches.operations.zones.destroy');

    // Ubicación física de la sucursal.
    Route::put(
        '/restaurants/{restaurant}/branches/{branch}/operations/location',
        [RestaurantController::class, 'updateBranchLocation']
    )->name('restaurants.branches.operations.location.update');

    Route::get(
    '/restaurants/{restaurant}/branches',
    [RestaurantController::class, 'branches']
    )->name('restaurants.branches');

    Route::post(
        '/restaurants/{restaurant}/branches',
        [RestaurantController::class, 'storeBranch']
    )->name('restaurants.branches.store');

    Route::put(
        '/restaurants/{restaurant}/branches/{branch}',
        [RestaurantController::class, 'updateBranch']
    )->name('restaurants.branches.update');

    Route::patch(
        '/restaurants/{restaurant}/branches/{branch}/status',
        [RestaurantController::class, 'updateBranchStatus']
    )->name('restaurants.branches.status');



    // Tarifas de entrega por distancia.
    Route::post(
        '/restaurants/{restaurant}/branches/{branch}/operations/rates',
        [RestaurantController::class, 'storeDeliveryRateTier']
    )->name('restaurants.branches.operations.rates.store');

    Route::put(
        '/restaurants/{restaurant}/branches/{branch}/operations/rates/{tier}',
        [RestaurantController::class, 'updateDeliveryRateTier']
    )->name('restaurants.branches.operations.rates.update');

    Route::delete(
        '/restaurants/{restaurant}/branches/{branch}/operations/rates/{tier}',
        [RestaurantController::class, 'destroyDeliveryRateTier']
    )->name('restaurants.branches.operations.rates.destroy');

    Route::get(
    '/restaurants/{restaurant}/staff',
    [RestaurantStaffController::class, 'index']
    )->name('restaurants.staff');
    
    Route::post(
    '/restaurants/{restaurant}/staff/invitations',
    [RestaurantStaffController::class, 'store']
    )->name('restaurants.staff.invitations.store');

    Route::get(
    '/staff/invitations/{token}',
    [RestaurantStaffController::class, 'showInvitation']
    )->name('staff.invitations.accept');

    Route::post(
        '/staff/invitations/{token}/accept',
        [RestaurantStaffController::class, 'acceptInvitation']
    )->name('staff.invitations.confirm');

    Route::delete(
    '/restaurants/{restaurant}/staff/invitations/{invitation}',
    [RestaurantStaffController::class, 'revokeInvitation']
    )->name('restaurants.staff.invitations.revoke');

    Route::put(
    '/restaurants/{restaurant}/staff/members/{member}/role',
    [RestaurantStaffController::class, 'updateMemberRole']
    )->name('restaurants.staff.members.update-role');
    
    Route::patch(
    '/restaurants/{restaurant}/staff/members/{member}/status',
    [RestaurantStaffController::class, 'updateMemberStatus']
    )->name('restaurants.staff.members.update-status');

    // Administración del catálogo: categorías
    Route::get(
        '/restaurants/{restaurant}/categories',
        [RestaurantCategoryController::class, 'index']
    )->name('restaurants.categories.index');

    Route::post(
        '/restaurants/{restaurant}/categories',
        [RestaurantCategoryController::class, 'store']
    )->name('restaurants.categories.store');

    Route::put(
        '/restaurants/{restaurant}/categories/{category}',
        [RestaurantCategoryController::class, 'update']
    )->name('restaurants.categories.update');

    Route::delete(
        '/restaurants/{restaurant}/categories/{category}',
        [RestaurantCategoryController::class, 'destroy']
    )->name('restaurants.categories.destroy');

    // Administración de productos
    Route::get(
        '/restaurants/{restaurant}/products',
        [RestaurantProductController::class, 'index']
    )->name('restaurants.products.index');

    Route::post(
        '/restaurants/{restaurant}/products',
        [RestaurantProductController::class, 'store']
    )->name('restaurants.products.store');

    Route::put(
        '/restaurants/{restaurant}/products/{product}',
        [RestaurantProductController::class, 'update']
    )->name('restaurants.products.update');

    Route::delete(
        '/restaurants/{restaurant}/products/{product}',
        [RestaurantProductController::class, 'destroy']
    )->name('restaurants.products.destroy');

    // Variantes de productos
    Route::post(
        '/restaurants/{restaurant}/products/{product}/variants',
        [RestaurantProductVariantController::class, 'store']
    )->name('restaurants.products.variants.store');

    Route::put(
        '/restaurants/{restaurant}/products/{product}/variants/{variant}',
        [RestaurantProductVariantController::class, 'update']
    )->name('restaurants.products.variants.update');

    Route::delete(
        '/restaurants/{restaurant}/products/{product}/variants/{variant}',
        [RestaurantProductVariantController::class, 'destroy']
    )->name('restaurants.products.variants.destroy');

    // IMÁGENES DE PRODUCTOS

    Route::post(
        '/restaurants/{restaurant}/products/{product}/images',
        [ProductImageController::class, 'store']
    )->name('restaurants.products.images.store');

    Route::put(
        '/restaurants/{restaurant}/products/{product}/images/{image}',
        [ProductImageController::class, 'update']
    )->name('restaurants.products.images.update');

    Route::delete(
        '/restaurants/{restaurant}/products/{product}/images/{image}',
        [ProductImageController::class, 'destroy']
    )->name('restaurants.products.images.destroy');

    // Grupos de modificadores
    Route::get(
        '/restaurants/{restaurant}/modifiers',
        [RestaurantModifierController::class, 'index']
    )->name('restaurants.modifiers.index');

    Route::post(
        '/restaurants/{restaurant}/modifiers',
        [RestaurantModifierController::class, 'store']
    )->name('restaurants.modifiers.store');

    Route::put(
        '/restaurants/{restaurant}/modifiers/{group}',
        [RestaurantModifierController::class, 'update']
    )->name('restaurants.modifiers.update');

    Route::delete(
        '/restaurants/{restaurant}/modifiers/{group}',
        [RestaurantModifierController::class, 'destroy']
    )->name('restaurants.modifiers.destroy');

    // Opciones de los grupos
    Route::post(
        '/restaurants/{restaurant}/modifiers/{group}/options',
        [RestaurantModifierController::class, 'storeOption']
    )->name('restaurants.modifiers.options.store');

    Route::put(
        '/restaurants/{restaurant}/modifiers/{group}/options/{option}',
        [RestaurantModifierController::class, 'updateOption']
    )->name('restaurants.modifiers.options.update');

    Route::delete(
        '/restaurants/{restaurant}/modifiers/{group}/options/{option}',
        [RestaurantModifierController::class, 'destroyOption']
    )->name('restaurants.modifiers.options.destroy');

    // Diseño y personalización del sitio público
    Route::get(
        '/restaurants/{restaurant}/site',
        [RestaurantSiteController::class, 'edit']
    )->name('restaurants.site.edit');

    Route::put(
        '/restaurants/{restaurant}/site',
        [RestaurantSiteController::class, 'update']
    )->name('restaurants.site.update');

    
    Route::get('/r/{slug}', [PublicRestaurantController::class, 'show'])
    ->name('storefront.show');

    Route::post(
    '/restaurants/{restaurant}/publish',
    [RestaurantPublicationController::class, 'publish']
    )->name('restaurants.publish');

    Route::post(
        '/restaurants/{restaurant}/unpublish',
        [RestaurantPublicationController::class, 'unpublish']
    )->name('restaurants.unpublish');

    // Dominios del restaurante
    Route::get(
        '/restaurants/{restaurant}/domains',
        [RestaurantDomainController::class, 'index']
    )->name('restaurants.domains.index');

    Route::post(
        '/restaurants/{restaurant}/domains',
        [RestaurantDomainController::class, 'store']
    )->name('restaurants.domains.store');

    Route::put(
        '/restaurants/{restaurant}/domains/{domain}/primary',
        [RestaurantDomainController::class, 'setPrimary']
    )->name('restaurants.domains.primary');

    Route::delete(
        '/restaurants/{restaurant}/domains/{domain}',
        [RestaurantDomainController::class, 'destroy']
    )->name('restaurants.domains.destroy');

    Route::post(
    '/restaurants/{restaurant}/domains/{domain}/regenerate-verification',
    [RestaurantDomainController::class, 'regenerateVerificationToken']
    )->name('restaurants.domains.regenerate-verification');

    Route::post(
    '/restaurants/{restaurant}/domains/{domain}/verify',
    [RestaurantDomainController::class, 'verifyDns']
    )->name('restaurants.domains.verify');

    Route::get(
    '/restaurants/{restaurant}/domains/{domain}/verification',
    [RestaurantDomainController::class, 'verificationPage']
    )->name('restaurants.domains.verification');
    

});
    Route::post('/delivery/quote', [
        DeliveryQuoteController::class,
        'store',
    ])
    ->middleware('throttle:20,1')
    ->name('delivery.quote');


    Route::post('/delivery/quote/automatic', [
    DeliveryQuoteController::class,
    'automatic',
    ])
    ->middleware('throttle:20,1')
    ->name('delivery.quote.automatic');

require __DIR__.'/settings.php';
