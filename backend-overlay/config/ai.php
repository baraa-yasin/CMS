<?php

return [
    // Secrets live ONLY here, server-side. The Next.js app never sees them.
    'api_url' => env('AI_API_URL', 'https://api.anthropic.com/v1/messages'),
    'api_key' => env('AI_API_KEY'),
    'model' => env('AI_MODEL', 'claude-sonnet-5-5'),
    'anthropic_version' => env('AI_API_VERSION', '2023-06-01'),
    'timeout' => (int) env('AI_TIMEOUT', 20),       // seconds
    'max_tokens' => (int) env('AI_MAX_TOKENS', 700),
    'daily_limit' => (int) env('AI_DAILY_LIMIT', 50), // requests per user per day
];
