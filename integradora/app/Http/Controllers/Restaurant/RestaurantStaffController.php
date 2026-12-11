<?php

namespace App\Http\Controllers\Restaurant;

use App\Http\Controllers\Controller;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Mail\RestaurantStaffInvitationMail;
use App\Models\RestaurantInvitation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use App\Models\RestaurantMember;

class RestaurantStaffController extends Controller
{
    

        public function store(Request $request, Restaurant $restaurant)
        {
            // 1. Comprobar los permisos del usuario que invita.
            $membership = $request->user()
                ->restaurantMemberships()
                ->where('restaurant_id', $restaurant->id)
                ->where('status', 'active')
                ->first();

            abort_unless(
                $membership && in_array($membership->role, ['owner', 'manager']),
                403
            );

            // 2. Normalizar y validar los datos.
            $request->merge([
                'email' => mb_strtolower(trim((string) $request->input('email'))),
            ]);

            $allowedRoles = $membership->role === 'owner'
                ? ['manager', 'staff', 'cook']
                : ['staff', 'cook'];

            $data = $request->validate([
                'email' => ['required', 'email', 'max:255'],
                'role' => ['required', 'string', 'in:' . implode(',', $allowedRoles)],
            ]);

            $email = $data['email'];

            // 3. Comprobar que no sea ya un miembro activo.
            $alreadyMember = $restaurant->members()
                ->where('status', 'active')
                ->whereHas('user', function ($query) use ($email) {
                    $query->whereRaw('LOWER(email) = ?', [$email]);
                })
                ->exists();

            if ($alreadyMember) {
                throw ValidationException::withMessages([
                    'email' => 'Esta persona ya es miembro activo del restaurante.',
                ]);
            }

            // 4. Comprobar si ya existe una invitación pendiente.
            $pendingInvitation = $restaurant->invitations()
                ->where('email', $email)
                ->whereNull('accepted_at')
                ->whereNull('revoked_at')
                ->where('expires_at', '>', now())
                ->exists();

            if ($pendingInvitation) {
                throw ValidationException::withMessages([
                    'email' => 'Ya existe una invitación pendiente para este correo.',
                ]);
            }

            // 5. Generar un token aleatorio y guardar únicamente su hash.
            $token = Str::random(64);

            $invitation = DB::transaction(function () use (
                $restaurant,
                $request,
                $email,
                $data,
                $token
            ) {
                return $restaurant->invitations()->create([
                    'email' => $email,
                    'role' => $data['role'],
                    'invited_by' => $request->user()->id,
                    'token_hash' => hash('sha256', $token),
                    'expires_at' => now()->addDays(7),
                ]);
            });

            // 6. Enviar el correo.
            Mail::to($email)->send(
                new RestaurantStaffInvitationMail($invitation, $token)
            );

            return back()->with(
                'success',
                'La invitación fue enviada correctamente.'
            );
    }




    public function index(Request $request, Restaurant $restaurant): Response
    {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant->id)
            ->where('status', 'active')
            ->first();

        abort_unless(
            $membership && in_array($membership->role, ['owner', 'manager']),
            403
        );

        // Obtener los miembros y sus datos de usuario.
        $members = $restaurant->members()
            ->with('user:id,name,email')
            ->orderBy('created_at')
            ->get();

        // Obtener las invitaciones enviadas.
        $invitations = $restaurant->invitations()
            ->with('inviter:id,name')
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('restaurants/staff', [
            'restaurant' => [
                'id' => $restaurant->id,
                'name' => $restaurant->name,
            ],
            'membership' => [
                'role' => $membership->role,
                'user_id' => $request->user()->id,
            ],
            'members' => $members,
            'invitations' => $invitations,
        ]);
    }





    public function showInvitation(Request $request, string $token)
    {
        $invitation = RestaurantInvitation::query()
            ->with('restaurant')
            ->where('token_hash', hash('sha256', $token))
            ->firstOrFail();

        abort_unless($invitation->isPending(), 404);

        $userEmail = mb_strtolower(trim($request->user()->email));
        $invitedEmail = mb_strtolower(trim($invitation->email));

        return Inertia::render('invitations/accept', [
            'invitation' => [
                'restaurant' => $invitation->restaurant->name,
                'role' => $invitation->role,
                'email' => $invitation->email,
                'expires_at' => $invitation->expires_at->toDateTimeString(),
            ],
            'token' => $token,
            'canAccept' => hash_equals($invitedEmail, $userEmail),
            'userEmail' => $request->user()->email,
        ]);
    }

    public function acceptInvitation(Request $request, string $token)
    {
        $user = $request->user();

        DB::transaction(function () use ($user, $token) {
            $invitation = RestaurantInvitation::query()
                ->where('token_hash', hash('sha256', $token))
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($invitation->isPending(), 404);

            $userEmail = mb_strtolower(trim($user->email));
            $invitedEmail = mb_strtolower(trim($invitation->email));

            if (!hash_equals($invitedEmail, $userEmail)) {
                throw ValidationException::withMessages([
                    'email' => 'Esta invitación fue enviada a otra dirección de correo.',
                ]);
            }

            $member = $invitation->restaurant->members()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if ($member && $member->status === 'active') {
                throw ValidationException::withMessages([
                    'invitation' => 'Ya eres miembro activo de este restaurante.',
                ]);
            }

            if ($member) {
                $member->update([
                    'role' => $invitation->role,
                    'status' => 'active',
                    'joined_at' => now(),
                ]);
            } else {
                $invitation->restaurant->members()->create([
                    'user_id' => $user->id,
                    'role' => $invitation->role,
                    'status' => 'active',
                    'joined_at' => now(),
                ]);
            }

            $invitation->update([
                'accepted_at' => now(),
            ]);
        });

        return redirect()
            ->route('dashboard')
            ->with('success', 'Has aceptado la invitación correctamente.');
    }


    public function revokeInvitation(
        Request $request,
        Restaurant $restaurant,
        RestaurantInvitation $invitation
    ) {
        $membership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant->id)
            ->where('status', 'active')
            ->first();

        abort_unless(
            $membership && in_array($membership->role, ['owner', 'manager']),
            403
        );

        // Comprobar que la invitación pertenece a este restaurante.
        abort_unless(
            $invitation->restaurant_id === $restaurant->id,
            404
        );

        // Un administrador no puede revocar invitaciones de otros administradores.
        if ($membership->role === 'manager') {
            abort_unless($invitation->role !== 'manager', 403);
        }

        DB::transaction(function () use ($invitation) {
            $lockedInvitation = RestaurantInvitation::query()
                ->whereKey($invitation->id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($lockedInvitation->isPending(), 422);

            $lockedInvitation->update([
                'revoked_at' => now(),
            ]);
        });

        return back()->with(
            'success',
            'La invitación fue revocada correctamente.'
        );
    }

    public function updateMemberRole(
    Request $request,
    Restaurant $restaurant,
    RestaurantMember $member
    ) {
        // Comprobar que el usuario tenga una membresía activa.
        $actorMembership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant->id)
            ->where('status', 'active')
            ->first();

        abort_unless(
            $actorMembership &&
            in_array($actorMembership->role, ['owner', 'manager']),
            403
        );

        // Comprobar que el miembro pertenezca al restaurante.
        abort_unless(
            $member->restaurant_id === $restaurant->id,
            404
        );

        // Solo se pueden modificar miembros activos.
        abort_unless($member->status === 'active', 422);

        // El propietario puede asignar manager, staff o cook.
        // El gerente solamente puede asignar staff o cook.
        $allowedRoles = $actorMembership->role === 'owner'
            ? ['manager', 'staff', 'cook']
            : ['staff', 'cook'];

        // Un gerente no puede modificar a otro gerente.
        if (
            $actorMembership->role === 'manager' &&
            $member->role === 'manager'
        ) {
            abort(403);
        }

        // El propietario no puede modificarse mediante esta función.
        abort_unless($member->role !== 'owner', 403);

        $validated = $request->validate([
            'role' => ['required', 'string', 'in:' . implode(',', $allowedRoles)],
        ]);

        // Volver a comprobar el miembro dentro de una transacción.
        DB::transaction(function () use ($restaurant, $member, $validated) {
            $lockedMember = RestaurantMember::query()
                ->where('restaurant_id', $restaurant->id)
                ->where('id', $member->id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless(
                $lockedMember->status === 'active' &&
                $lockedMember->role !== 'owner',
                422
            );

            $lockedMember->update([
                'role' => $validated['role'],
            ]);
        });

        return back()->with(
            'success',
            'El puesto del miembro se actualizó correctamente.'
        );
    }

    public function updateMemberStatus(
    Request $request,
    Restaurant $restaurant,
    RestaurantMember $member
    ) {
        $actorMembership = $request->user()
            ->restaurantMemberships()
            ->where('restaurant_id', $restaurant->id)
            ->where('status', 'active')
            ->first();

        abort_unless(
            $actorMembership &&
            in_array($actorMembership->role, ['owner', 'manager']),
            403
        );

        abort_unless($member->restaurant_id === $restaurant->id, 404);

        // Nadie puede cambiar su propio estado desde esta función.
        abort_unless($member->user_id !== $request->user()->id, 403);

        // El propietario nunca puede ser suspendido.
        abort_unless($member->role !== 'owner', 403);

        // Los gerentes solamente pueden gestionar empleados y cocineros.
        if (
            $actorMembership->role === 'manager' &&
            !in_array($member->role, ['staff', 'cook'])
        ) {
            abort(403);
        }

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:active,suspended'],
        ]);

        DB::transaction(function () use (
            $restaurant,
            $member,
            $validated,
            $actorMembership,
            $request
        ) {
            $lockedMember = RestaurantMember::query()
                ->where('restaurant_id', $restaurant->id)
                ->where('id', $member->id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless(
                $lockedMember->user_id !== $request->user()->id &&
                $lockedMember->role !== 'owner',
                403
            );

            if (
                $actorMembership->role === 'manager' &&
                !in_array($lockedMember->role, ['staff', 'cook'])
            ) {
                abort(403);
            }

            $lockedMember->update([
                'status' => $validated['status'],
            ]);
        });

        return back()->with(
            'success',
            $validated['status'] === 'suspended'
                ? 'El acceso del miembro fue suspendido.'
                : 'El acceso del miembro fue reactivado.'
        );
    }


}
