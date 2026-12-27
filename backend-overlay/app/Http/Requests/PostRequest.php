<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class PostRequest extends ManageContentRequest
{
    public function rules(): array
    {
        return $this->sharedRules() + [
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('type', 'post')],
            'cover_media_id' => ['nullable', 'exists:media,id'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:50000'],
        ];
    }
}
