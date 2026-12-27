<?php

namespace Tests\Feature;

use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesUsers;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PermissionTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public static function protectedGetEndpoints(): array
    {
        return [['dashboard'], ['courses'], ['posts'], ['pages'], ['categories'], ['media'], ['inquiries'], ['users'], ['settings'], ['menu']];
    }

    #[DataProvider('protectedGetEndpoints')]
    public function test_guests_get_401_on_every_admin_endpoint(string $path): void
    {
        $this->getJson("/api/v1/admin/{$path}")->assertUnauthorized();
    }

    public function test_editor_cannot_reach_admin_only_endpoints(): void
    {
        $this->actingAsEditor();

        $this->getJson('/api/v1/admin/users')->assertForbidden();
        $this->postJson('/api/v1/admin/users', ['name' => 'X', 'email' => 'x@x.test', 'password' => 'Password123!', 'role' => 'admin'])->assertForbidden();
        $this->getJson('/api/v1/admin/settings')->assertForbidden();
        $this->putJson('/api/v1/admin/settings', ['site_name' => 'Hacked'])->assertForbidden();
        $this->putJson('/api/v1/admin/menu', ['items' => []])->assertForbidden();
    }

    public function test_editor_can_use_content_endpoints_and_dashboard(): void
    {
        $this->actingAsEditor();

        $this->getJson('/api/v1/admin/dashboard')->assertOk();
        $this->getJson('/api/v1/admin/courses')->assertOk();
        $this->getJson('/api/v1/admin/inquiries')->assertOk();
    }

    public function test_only_admin_can_delete_inquiries(): void
    {
        $inquiry = Inquiry::create(['name' => 'A', 'email' => 'a@a.test', 'message' => 'Hello there friend']);

        $this->actingAsEditor();
        $this->deleteJson("/api/v1/admin/inquiries/{$inquiry->id}")->assertForbidden();

        $this->actingAsAdmin();
        $this->deleteJson("/api/v1/admin/inquiries/{$inquiry->id}")->assertNoContent();
    }

    public function test_admin_can_manage_users(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/users', ['name' => 'New Editor', 'email' => 'new@academy.test', 'password' => 'Password123!', 'role' => 'editor'])
            ->assertCreated()->assertJsonPath('data.role', 'editor');

        $this->postJson('/api/v1/admin/users', ['name' => 'Bad', 'email' => 'bad@academy.test', 'password' => 'short', 'role' => 'superuser'])
            ->assertStatus(422)->assertJsonValidationErrors(['password', 'role']);
    }

    public function test_deactivating_a_user_revokes_their_tokens(): void
    {
        $target = User::factory()->create(['role' => 'editor']);
        $target->createToken('x');

        $this->actingAsAdmin();
        $this->putJson("/api/v1/admin/users/{$target->id}", ['name' => $target->name, 'email' => $target->email, 'role' => 'editor', 'is_active' => false])
            ->assertOk();

        $this->assertSame(0, $target->tokens()->count());
    }

    public function test_admin_cannot_demote_own_account(): void
    {
        $admin = $this->actingAsAdmin();

        $this->putJson("/api/v1/admin/users/{$admin->id}", ['name' => $admin->name, 'email' => $admin->email, 'role' => 'editor'])
            ->assertStatus(422);
    }
}
