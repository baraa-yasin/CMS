<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Shared shape for courses, posts and pages. Heavy fields (body, SEO) are only
 * sent on detail routes; admin-only fields never appear on public routes.
 */
abstract class ContentResource extends JsonResource
{
    protected function isDetail(Request $request): bool
    {
        return $request->routeIs('*.show', '*.store', '*.update', '*.publish', '*.unpublish');
    }

    protected function isAdmin(Request $request): bool
    {
        return $request->routeIs('admin.*');
    }

    protected function common(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'published_at' => $this->published_at,
            'seo_title' => $this->when($this->isDetail($request), $this->seo_title),
            'seo_description' => $this->when($this->isDetail($request), $this->seo_description),
            'status' => $this->when($this->isAdmin($request), $this->status),
            'updated_at' => $this->when($this->isAdmin($request), $this->updated_at),
        ];
    }
}
