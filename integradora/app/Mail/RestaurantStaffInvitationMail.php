<?php

namespace App\Mail;

use App\Models\RestaurantInvitation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RestaurantStaffInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public RestaurantInvitation $invitation,
        public string $token
    ) {
        $this->invitation->loadMissing(['restaurant', 'inviter']);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Invitación para colaborar en ' . $this->invitation->restaurant->name
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.restaurant-staff-invitation',
            with: [
                'restaurant' => $this->invitation->restaurant,
                'inviter' => $this->invitation->inviter,
                'role' => $this->invitation->role,
                'acceptUrl' => route('staff.invitations.accept', [
                    'token' => $this->token,
                ]),
                'expiresAt' => $this->invitation->expires_at,
            ]
        );
    }
}
