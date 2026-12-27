<?php

namespace App\Http\Requests;

use App\Models\Category;
use Illuminate\Validation\Rule;

class CategoryRequest extends ManageContentRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140', 'regex:/^[\pL\pN-]+$/u'],
            'type' => ['required', Rule::in(Category::TYPES)],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
