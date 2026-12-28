<?php

namespace App\Services\Ai;

use App\Exceptions\AiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class OllamaTextGenerator implements TextGenerator
{
    public function generate(string $system, string $prompt): string
    {
        try {
            $response = Http::timeout(config('ai.ollama_timeout'))
                ->post(rtrim(config('ai.ollama_url'), '/').'/api/chat', [
                    'model' => config('ai.ollama_model'),
                    'stream' => false,
                    'think' => false,
                    'messages' => [
                        ['role' => 'system', 'content' => $system],
                        ['role' => 'user', 'content' => $prompt],
                    ],
                    'options' => ['num_predict' => 700],
                ]);
        } catch (ConnectionException) {
            throw new AiException('Ollama is unavailable or did not respond in time.', 504);
        }

        if ($response->failed()) {
            throw new AiException('Ollama could not generate a response. Check the local model.', 502);
        }

        $text = $response->json('message.content');
        if (! is_string($text) || trim($text) === '') {
            throw new AiException('Ollama returned an empty response.', 502);
        }

        return trim($text);
    }
}
