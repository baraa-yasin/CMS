<?php

namespace App\Services\Ai;

/** Provider-agnostic port: swap the implementation in AppServiceProvider. */
interface TextGenerator
{
    public function generate(string $system, string $prompt): string;
}
