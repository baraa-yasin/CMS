<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Base for every admin write request: role is checked before validation runs. */
abstract class ManageContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->canManageContent();
    }

    /** Fields shared by courses, posts and pages. */
    protected function sharedRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:200', 'regex:/^[\pL\pN-]+$/u'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'seo_title' => ['nullable', 'string', 'max:70'],
            'seo_description' => ['nullable', 'string', 'max:160'],
        ];
    }
}
