<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\PageRequest;
use App\Http\Resources\PageResource;
use App\Models\Page;
use Illuminate\Http\JsonResponse;

class AdminPageController extends AdminContentController
{
    protected function model(): string { return Page::class; }
    protected function resource(): string { return PageResource::class; }

    public function store(PageRequest $request): JsonResponse
    {
        return $this->persist($request);
    }

    public function update(PageRequest $request, int $id): JsonResponse
    {
        return $this->persist($request, $id);
    }
}
