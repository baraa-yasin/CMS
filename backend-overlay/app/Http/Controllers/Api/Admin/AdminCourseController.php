<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\CourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminCourseController extends AdminContentController
{
    protected function model(): string { return Course::class; }
    protected function resource(): string { return CourseResource::class; }
    protected function with(): array { return ['category', 'cover']; }
    protected function ownerColumn(): ?string { return 'created_by'; }

    protected function filter(Builder $query, Request $request): Builder
    {
        return parent::filter($query, $request)
            ->when($request->query('category_id'), fn ($q, $id) => $q->where('category_id', $id));
    }

    public function store(CourseRequest $request): JsonResponse
    {
        return $this->persist($request);
    }

    public function update(CourseRequest $request, int $id): JsonResponse
    {
        return $this->persist($request, $id);
    }
}
