<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\PostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPostController extends AdminContentController
{
    protected function model(): string { return Post::class; }
    protected function resource(): string { return PostResource::class; }
    protected function with(): array { return ['category', 'cover', 'author']; }
    protected function ownerColumn(): ?string { return 'author_id'; }

    protected function filter(Builder $query, Request $request): Builder
    {
        return parent::filter($query, $request)
            ->when($request->query('category_id'), fn ($q, $id) => $q->where('category_id', $id));
    }

    public function store(PostRequest $request): JsonResponse
    {
        return $this->persist($request);
    }

    public function update(PostRequest $request, int $id): JsonResponse
    {
        return $this->persist($request, $id);
    }
}
