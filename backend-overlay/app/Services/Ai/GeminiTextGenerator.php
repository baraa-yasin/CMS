<?php

namespace App\Services\Ai;

use App\Exceptions\AiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiTextGenerator implements TextGenerator
{
    public function generate(string $system, string $prompt): string
    {
        $key = config('ai.gemini_api_key');
        if (! $key) {
            throw new AiException('The AI feature is not configured.', 503);
        }

        $url = rtrim(config('ai.gemini_api_url'), '/').'/'.rawurlencode(config('ai.gemini_model')).':generateContent';
        try {
            $response = Http::withHeaders(['x-goog-api-key' => $key])
                ->timeout(config('ai.timeout'))->acceptJson()->post($url, [
                    'systemInstruction' => ['parts' => [['text' => $system]]],
                    'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                    'generationConfig' => ['maxOutputTokens' => (int) config('ai.gemini_max_tokens')],
                ]);
        } catch (ConnectionException) {
            Log::warning('Gemini provider unreachable or timed out.');
            throw new AiException('The AI service did not respond in time. Please try again.', 504);
        }

        if ($response->status() === 429) {
            throw new AiException('The AI service limit was reached. Please try again later.', 429);
        }
        if ($response->failed()) {
            Log::warning('Gemini provider returned an error.', ['status' => $response->status()]);
            throw new AiException('The AI service is currently unavailable.', 502);
        }

        $text = collect($response->json('candidates.0.content.parts', []))
            ->filter(fn ($part) => ! ($part['thought'] ?? false))
            ->pluck('text')->filter()->implode('');
        if (trim($text) === '') {
            throw new AiException('The AI service returned an empty response.', 502);
        }

        return $text;
    }
}
