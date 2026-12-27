<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\Concerns\CreatesUsers;
use Tests\TestCase;

class GeminiFeatureTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['ai.provider' => 'gemini', 'ai.gemini_api_key' => 'test-key', 'ai.daily_limit' => 50]);
        $this->actingAsEditor();
    }

    public function test_gemini_suggestion_requires_editor_approval(): void
    {
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [['content' => ['parts' => [['text' => 'A practical course.']]]]],
        ])]);

        $this->postJson('/api/v1/admin/ai/generate', ['task' => 'course_description', 'title' => 'Web Development'])
            ->assertOk()->assertJsonPath('data.result', 'A practical course.')
            ->assertJsonPath('data.requires_approval', true);

        Http::assertSent(fn (Request $request) => str_contains($request->url(), ':generateContent')
            && $request->hasHeader('x-goog-api-key', 'test-key')
            && isset($request['systemInstruction']['parts'][0]['text']));
    }

    public function test_gemini_quota_and_timeout_are_reported(): void
    {
        $calls = 0;
        Http::fake(function () use (&$calls) {
            if (++$calls === 1) {
                return Http::response([], 429);
            }
            throw new ConnectionException('timeout');
        });
        $payload = ['task' => 'course_description', 'title' => 'Web Development'];
        $this->postJson('/api/v1/admin/ai/generate', $payload)->assertStatus(429);
        $this->postJson('/api/v1/admin/ai/generate', $payload)->assertStatus(504);
    }

    public function test_gemini_seo_result_is_parsed(): void
    {
        Http::fake(['*' => Http::response(['candidates' => [['content' => ['parts' => [
            ['thought' => true, 'text' => 'Internal'],
            ['text' => '{"seo_title":"Web course","seo_description":"Learn web development."}'],
        ]]]]])]);
        $this->postJson('/api/v1/admin/ai/generate', ['task' => 'seo', 'title' => 'Web Development'])
            ->assertOk()->assertJsonPath('data.result.seo_title', 'Web course');
    }
}
