<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class PageResource extends ContentResource
{
    public function toArray(Request $request): array
    {
        return $this->common($request) + [
            'body' => $this->when($this->isDetail($request), $this->body),
        ];
    }
}
