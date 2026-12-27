<?php

namespace App\Http\Requests;

use App\Services\Ai\AiContentService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AiGenerateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('use-ai') ?? false;
    }

    public function rules(): array
    {
        return [
            'task' => ['required', Rule::in(AiContentService::TASKS)],
            'title' => ['required', 'string', 'max:200'],
            'content' => ['nullable', 'string', 'max:8000'],
            'keywords' => ['nullable', 'string', 'max:200'],
            'level' => ['nullable', 'string', 'max:20'],
            'language' => ['nullable', Rule::in(['en', 'ar'])],
        ];
    }
}
