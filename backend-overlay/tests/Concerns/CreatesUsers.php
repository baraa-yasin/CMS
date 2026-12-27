<?php

namespace Tests\Concerns;

use App\Models\User;
use Laravel\Sanctum\Sanctum;

trait CreatesUsers
{
    protected function actingAsAdmin(): User
    {
        return Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN, 'is_active' => true]), ['*']);
    }

    protected function actingAsEditor(): User
    {
        return Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_EDITOR, 'is_active' => true]), ['*']);
    }

    protected function coursePayload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Intro to Laravel',
            'level' => 'beginner',
            'status' => 'draft',
            'price' => 99,
            'duration_hours' => 20,
        ], $overrides);
    }
}
