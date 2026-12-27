<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class PublicCourseController extends PublicContentController
{
    protected function model(): string { return Course::class; }
    protected function resource(): string { return CourseResource::class; }
    protected function with(): array { return ['category', 'cover']; }

    protected function filter(Builder $query, Request $request): Builder
    {
        return parent::filter($query, $request)
            ->when($request->query('category'), fn ($q, $slug) => $q->whereHas('category', fn ($c) => $c->where('slug', $slug)))
            ->when($request->query('level'), fn ($q, $level) => $q->where('level', $level))
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true));
    }
}
