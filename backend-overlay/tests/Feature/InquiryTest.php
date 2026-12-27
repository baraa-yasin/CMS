<?php

namespace Tests\Feature;

use App\Models\Inquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesUsers;
use Tests\TestCase;

class InquiryTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    private function valid(array $o = []): array
    {
        return array_merge(['name' => 'Lina', 'email' => 'lina@example.test', 'message' => 'When does the next cohort start?'], $o);
    }

    public function test_public_can_submit_and_it_is_persisted_as_new(): void
    {
        $this->postJson('/api/v1/inquiries', $this->valid())->assertCreated()->assertJsonStructure(['message']);

        $this->assertDatabaseHas('inquiries', ['email' => 'lina@example.test', 'status' => 'new']);
    }

    public function test_validation_and_honeypot(): void
    {
        $this->postJson('/api/v1/inquiries', [])->assertStatus(422)->assertJsonValidationErrors(['name', 'email', 'message']);
        $this->postJson('/api/v1/inquiries', $this->valid(['email' => 'not-an-email']))->assertStatus(422);
        $this->postJson('/api/v1/inquiries', $this->valid(['website' => 'http://spam.test']))->assertStatus(422);
        $this->assertDatabaseCount('inquiries', 0);
    }

    public function test_public_cannot_read_stored_inquiries(): void
    {
        Inquiry::create($this->valid());

        $this->getJson('/api/v1/inquiries')->assertStatus(405);
        $this->getJson('/api/v1/admin/inquiries')->assertUnauthorized();
    }

    public function test_submission_is_throttled(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/inquiries', $this->valid())->assertCreated();
        }
        $this->postJson('/api/v1/inquiries', $this->valid())->assertStatus(429);
    }

    public function test_editor_can_search_filter_and_update_status(): void
    {
        $a = Inquiry::create($this->valid(['name' => 'Alpha', 'subject' => 'Fees']));
        Inquiry::create($this->valid(['name' => 'Beta', 'email' => 'beta@example.test']));
        $this->actingAsEditor();

        $this->getJson('/api/v1/admin/inquiries?q=alpha')->assertJsonCount(1, 'data');
        $this->patchJson("/api/v1/admin/inquiries/{$a->id}/status", ['status' => 'in_progress'])->assertOk()->assertJsonPath('data.status', 'in_progress');
        $this->getJson('/api/v1/admin/inquiries?status=in_progress')->assertJsonCount(1, 'data');
        $this->patchJson("/api/v1/admin/inquiries/{$a->id}/status", ['status' => 'closed'])->assertStatus(422);
    }
}
