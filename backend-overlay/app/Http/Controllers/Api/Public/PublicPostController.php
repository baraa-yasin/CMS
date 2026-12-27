<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class PublicPostController extends PublicContentController
{
    protected function model(): string { return Post::class; }
    protected function resource(): string { return PostResource::class; }
    protected function with(): array { return ['category', 'cover', 'author']; }

    protected function filter(Builder $query, Request $request): Builder
    {
        return parent::filter($query, $request)
            ->when($request->query('category'), fn ($q, $slug) => $q->whereHas('category', fn ($c) => $c->where('slug', $slug)));
    }
}
