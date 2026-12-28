<?php

return [
    'provider' => env('AI_PROVIDER', 'templates'),
    'ollama_url' => env('OLLAMA_URL', 'http://127.0.0.1:11434'),
    'ollama_model' => env('OLLAMA_MODEL', 'qwen3:1.7b'),
    'ollama_timeout' => (int) env('OLLAMA_TIMEOUT', 180),
    'gemini_api_key' => env('GEMINI_API_KEY'),
    'gemini_api_url' => env('GEMINI_API_URL', 'https://generativelanguage.googleapis.com/v1beta/models'),
    'gemini_model' => env('GEMINI_MODEL', 'gemini-3.5-flash-lite'),
    'gemini_max_tokens' => (int) env('GEMINI_MAX_TOKENS', 2048),
    // Secrets live ONLY here, server-side. The Next.js app never sees them.
    'api_url' => env('AI_API_URL', 'https://api.anthropic.com/v1/messages'),
    'api_key' => env('AI_API_KEY'),
    'model' => env('AI_MODEL', 'claude-sonnet-5-5'),
    'anthropic_version' => env('AI_API_VERSION', '2023-06-01'),
    'timeout' => (int) env('AI_TIMEOUT', 20),       // seconds
    'max_tokens' => (int) env('AI_MAX_TOKENS', 700),
    'daily_limit' => (int) env('AI_DAILY_LIMIT', 50), // requests per user per day
];
