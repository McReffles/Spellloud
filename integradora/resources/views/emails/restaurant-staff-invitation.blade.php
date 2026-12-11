
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Invitación al restaurante</title>
</head>
<body>
    <h1>¡Has recibido una invitación!</h1>

    <p>
        @if ($inviter)
            {{ $inviter->name }} te ha invitado a colaborar en
        @else
            Has sido invitado a colaborar en
        @endif

        <strong>{{ $restaurant->name }}</strong>.
    </p>

    <p>
        El puesto asignado será:
        <strong>
            {{ [
                'manager' => 'Administrador',
                'staff' => 'Empleado',
                'cook' => 'Cocinero',
            ][$role] ?? $role }}
        </strong>
    </p>

    <p>
        Para aceptar la invitación, utiliza el siguiente enlace:
    </p>

    <p>
        <a href="{{ $acceptUrl }}">Aceptar invitación</a>
    </p>

    <p>
        Esta invitación vence el
        {{ $expiresAt->timezone(config('app.timezone'))->format('d/m/Y H:i') }}.
    </p>

    <p>
        Si no esperabas esta invitación, puedes ignorar este correo.
    </p>
</body>
</html>
