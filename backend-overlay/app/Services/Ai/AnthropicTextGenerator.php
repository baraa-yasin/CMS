<?php

namespace App\Services\Ai;

use App\Exceptions\AiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AnthropicTextGenerator implements TextGenerator
{
    public function generate(string $system, string $prompt): string
    {
        $key = config('ai.api_key');
        if (! $key) {
            throw new AiException('The AI feature is not configured.', 503);
        }

        try {
            $response = Http::withHeaders([
                'x-api-key' => $key,
                'anthropic-version' => config('ai.anthropic_version'),
            ])
                ->timeout(config('ai.timeout'))
                ->acceptJson()
                ->post(config('ai.api_url'), [
                    'model' => config('ai.model'),
                    'max_tokens' => config('ai.max_tokens'),
                    'system' => $system,
                    'messages' => [['role' => 'user', 'content' => $prompt]],
                ]);
        } catch (ConnectionException) {
            Log::warning('AI provider unreachable or timed out.');
            throw new AiException('The AI service did not respond in time. Please try again.', 504);
        }

        if ($response->failed()) {
            // Log status only: never the key, the prompt or the editor's content.
            Log::warning('AI provider returned an error.', ['status' => $response->status()]);
            throw new AiException('The AI service is currently unavailable.', 502);
        }

        $text = collect($response->json('content', []))
            ->where('type', 'text')
            ->pluck('text')
            ->implode('');

        if (trim($text) === '') {
            throw new AiException('The AI service returned an empty response.', 502);
        }

        return $text;
    }
}
