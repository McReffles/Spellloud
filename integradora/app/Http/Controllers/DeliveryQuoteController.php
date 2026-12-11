<?php

namespace App\Http\Controllers;

use App\Exceptions\DeliveryLocationNotCoveredException;
use App\Exceptions\DeliveryQuoteUnavailableException;
use App\Models\RestaurantBranch;
use App\Services\DeliveryQuoteService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;
use App\Exceptions\DeliveryBranchClosedException;

class DeliveryQuoteController extends Controller
{
    public function store(
        Request $request,
        DeliveryQuoteService $quoteService
    ): JsonResponse {
        $data = $request->validate([
            'restaurant_id' => [
                'required',
                'uuid',
                'exists:restaurants,id',
            ],
            'branch_id' => [
                'required',
                'uuid',
            ],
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

        $branch = RestaurantBranch::query()
            ->with('restaurant')
            ->where('restaurant_id', $data['restaurant_id'])
            ->whereKey($data['branch_id'])
            ->where('status', 'active')
            ->first();

        if (!$branch) {
            return response()->json([
                'message' => 'La sucursal no existe o no está disponible.',
            ], 404);
        }

        try {
            $quote = $quoteService->calculate(
                $branch,
                (float) $data['longitude'],
                (float) $data['latitude']
            );

            return response()->json([
                'message' => 'Cotización calculada correctamente.',
                'quote' => $quote,
            ]);

        } catch (DeliveryLocationNotCoveredException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
                'covered' => false,
            ], 422);

        } catch (DeliveryQuoteUnavailableException $exception) {
            Log::warning('No fue posible calcular una cotización.', [
                'branch_id' => $branch->id,
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'message' => 'No fue posible calcular el costo de entrega en este momento.',
            ], 503);

        } catch (RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 422);

        } catch (Throwable $exception) {
            Log::error('Error inesperado al calcular una entrega.', [
                'branch_id' => $branch->id,
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'message' => 'Ocurrió un error al calcular la entrega.',
            ], 500);
        }
    }
        
        public function automatic(
            Request $request,

            DeliveryQuoteService $quoteService
        ): JsonResponse {
            $data = $request->validate([
                'restaurant_id' => [
                    'required',
                    'uuid',
                    'exists:restaurants,id',
                ],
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

            try {
                $quote = $quoteService->calculateForRestaurant(
                    $data['restaurant_id'],
                    (float) $data['longitude'],
                    (float) $data['latitude']
                );

                return response()->json([
                    'message' => 'Sucursal seleccionada y cotización calculada correctamente.',
                    'quote' => $quote,
                ]);
            } catch (DeliveryBranchClosedException $exception) {
                return response()->json([
                    'message' => $exception->getMessage(),
                    'available' => false,
                ], 409);

            } catch (DeliveryLocationNotCoveredException $exception) {
                return response()->json([
                    'message' => $exception->getMessage(),
                    'covered' => false,
                ], 422);

            } catch (DeliveryQuoteUnavailableException $exception) {
                return response()->json([
                    'message' => $exception->getMessage(),
                ], 503);
            }
        }

}
