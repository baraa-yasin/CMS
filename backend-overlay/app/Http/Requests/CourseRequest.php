<?php

namespace App\Http\Requests;

use App\Models\Course;
use Illuminate\Validation\Rule;

class CourseRequest extends ManageContentRequest
{
    public function rules(): array
    {
        return $this->sharedRules() + [
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('type', 'course')],
            'cover_media_id' => ['nullable', 'exists:media,id'],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:20000'],
            'level' => ['required', Rule::in(Course::LEVELS)],
            'duration_hours' => ['nullable', 'integer', 'min:1', 'max:2000'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:100000'],
            'is_featured' => ['boolean'],
        ];
    }
}
