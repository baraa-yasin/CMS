<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    use AuthorizesRequests;

    /** Escape LIKE wildcards so user input is matched literally. */
    protected function likeTerm(string $term): string
    {
        return '%'.str_replace(['\\', '%', '_'], ['\\\\', '\%', '\_'], $term).'%';
    }

    protected function perPage(int $default = 12): int
    {
        return max(1, min((int) request()->integer('per_page', $default), 100));
    }
}
