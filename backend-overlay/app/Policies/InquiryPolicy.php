<?php

namespace App\Policies;

use App\Models\User;

/** Editors may read and triage inquiries; only Admins may delete them. */
class InquiryPolicy extends ContentPolicy
{
    public function delete(User $user): bool
    {
        return $user->isAdmin();
    }
}
