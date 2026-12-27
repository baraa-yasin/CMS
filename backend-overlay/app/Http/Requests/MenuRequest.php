<?php

namespace App\Http\Requests;

use App\Models\MenuItem;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MenuRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    public function rules(): array
    {
        return [
            'items' => ['present', 'array', 'max:40'],
            'items.*.location' => ['required', Rule::in(MenuItem::LOCATIONS)],
            'items.*.label' => ['required', 'string', 'max:80'],
            // Internal path or absolute http(s) URL only: blocks javascript: links.
            'items.*.url' => ['required', 'string', 'max:255', 'regex:/^(\/|https?:\/\/)/'],
            'items.*.is_active' => ['boolean'],
        ];
    }
}
