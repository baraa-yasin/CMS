<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class PostResource extends ContentResource
{
    public function toArray(Request $request): array
    {
        return $this->common($request) + [
            'excerpt' => $this->excerpt,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'author' => $this->whenLoaded('author', fn () => $this->author?->name),
            'cover_url' => $this->whenLoaded('cover', fn () => $this->cover?->url),
            'category_id' => $this->when($this->isAdmin($request), $this->category_id),
            'cover_media_id' => $this->when($this->isAdmin($request), $this->cover_media_id),
            'body' => $this->when($this->isDetail($request), $this->body),
        ];
    }
}
