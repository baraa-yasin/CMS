<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesUsers;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    private function user(array $attrs = []): User
    {
        return User::factory()->create($attrs + ['email' => 'ed@academy.test', 'password' => 'Password123!', 'role' => 'editor']);
    }

    public function test_login_returns_token_and_user(): void
    {
        $this->user();

        $this->postJson('/api/v1/auth/login', ['email' => 'ed@academy.test', 'password' => 'Password123!'])
            ->assertOk()
            ->assertJsonStructure(['data' => ['token', 'user' => ['id', 'name', 'email', 'role']]])
            ->assertJsonMissingPath('data.user.password');
    }

    public function test_wrong_password_is_rejected_with_generic_error(): void
    {
        $this->user();

        $this->postJson('/api/v1/auth/login', ['email' => 'ed@academy.test', 'password' => 'nope'])
            ->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_inactive_user_cannot_log_in(): void
    {
        $this->user(['is_active' => false]);

        $this->postJson('/api/v1/auth/login', ['email' => 'ed@academy.test', 'password' => 'Password123!'])
            ->assertStatus(422);
    }

    public function test_login_requires_both_fields(): void
    {
        $this->postJson('/api/v1/auth/login', [])->assertStatus(422)->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_is_throttled(): void
    {
        $this->user();

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/login', ['email' => 'ed@academy.test', 'password' => 'bad'])->assertStatus(422);
        }

        $this->postJson('/api/v1/auth/login', ['email' => 'ed@academy.test', 'password' => 'bad'])->assertStatus(429);
    }

    public function test_logout_revokes_the_token(): void
    {
        $this->user();
        $token = $this->postJson('/api/v1/auth/login', ['email' => 'ed@academy.test', 'password' => 'Password123!'])
            ->json('data.token');

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized()->assertJsonStructure(['message']);

        $this->actingAsEditor();
        $this->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.role', 'editor');
    }
}
