<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class CourseResource extends ContentResource
{
    public function toArray(Request $request): array
    {
        return $this->common($request) + [
            'summary' => $this->summary,
            'level' => $this->level,
            'duration_hours' => $this->duration_hours,
            'price' => $this->price,
            'is_featured' => $this->is_featured,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'cover_url' => $this->whenLoaded('cover', fn () => $this->cover?->url),
            'category_id' => $this->when($this->isAdmin($request), $this->category_id),
            'cover_media_id' => $this->when($this->isAdmin($request), $this->cover_media_id),
            'description' => $this->when($this->isDetail($request), $this->description),
        ];
    }
}
