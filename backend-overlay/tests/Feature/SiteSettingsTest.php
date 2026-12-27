<?php

namespace Tests\Feature;

use App\Models\MenuItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesUsers;
use Tests\TestCase;

class SiteSettingsTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_admin_updates_settings_and_public_site_reflects_them(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/settings', ['site_name' => 'My Academy', 'footer_text' => 'Footer'])->assertOk();

        $this->getJson('/api/v1/site')->assertOk()
            ->assertJsonPath('data.settings.site_name', 'My Academy')
            ->assertJsonPath('data.settings.footer_text', 'Footer');
    }

    public function test_admin_replaces_menu_in_order(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/menu', ['items' => [
            ['location' => 'header', 'label' => 'Home', 'url' => '/'],
            ['location' => 'header', 'label' => 'Courses', 'url' => '/courses'],
            ['location' => 'footer', 'label' => 'Privacy', 'url' => '/privacy'],
        ]])->assertOk();

        $this->getJson('/api/v1/site')
            ->assertJsonPath('data.menu.header.0.label', 'Home')
            ->assertJsonPath('data.menu.header.1.label', 'Courses')
            ->assertJsonCount(1, 'data.menu.footer');
        $this->assertSame(3, MenuItem::count());
    }

    public function test_menu_rejects_javascript_urls(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/menu', ['items' => [['location' => 'header', 'label' => 'X', 'url' => 'javascript:alert(1)']]])
            ->assertStatus(422)->assertJsonValidationErrors('items.0.url');
    }

    public function test_unknown_settings_keys_are_ignored(): void
    {
        $this->actingAsAdmin();

        $this->putJson('/api/v1/admin/settings', ['site_name' => 'A', 'evil_key' => 'x'])->assertOk()->assertJsonMissingPath('data.evil_key');
    }
}
