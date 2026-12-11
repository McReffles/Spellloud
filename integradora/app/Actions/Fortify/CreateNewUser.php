<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Restaurant;
use App\Models\RestaurantMember;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param array<string, mixed> $input
     */
    public function create(array $input): User
    {
        $validated = Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),

            'account_type' => [
                'required',
                Rule::in(['customer', 'owner']),
            ],

            'restaurant_name' => [
                'required_if:account_type,owner',
                'nullable',
                'string',
                'max:255',
            ],
        ])->validate();

        return DB::transaction(function () use ($validated) {

            // 1. Crear el usuario
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);

            // 2. Asignar el rol global de cliente
            $customerRole = Role::where('name', 'customer')->firstOrFail();

            $user->roles()->attach($customerRole->id);

            // 3. Si es propietario, crear su restaurante
            if ($validated['account_type'] === 'owner') {

                $restaurantName = $validated['restaurant_name'];

                $baseSlug = Str::slug($restaurantName);
                $slug = $baseSlug;
                $counter = 1;

                // Evitar conflictos con nombres de restaurantes existentes
                while (Restaurant::where('slug', $slug)->exists()) {
                    $slug = $baseSlug . '-' . $counter;
                    $counter++;
                }

                $restaurant = Restaurant::create([
                    'created_by' => $user->id,
                    'name' => $restaurantName,
                    'slug' => $slug,
                    'status' => 'draft',
                ]);

                // 4. Registrar al usuario como propietario
                RestaurantMember::create([
                    'restaurant_id' => $restaurant->id,
                    'user_id' => $user->id,
                    'role' => 'owner',
                    'status' => 'active',
                    'joined_at' => now(),
                ]);
            }

            return $user;
        });
    }
}
