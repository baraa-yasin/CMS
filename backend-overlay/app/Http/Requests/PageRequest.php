<?php

namespace App\Http\Requests;

class PageRequest extends ManageContentRequest
{
    public function rules(): array
    {
        return $this->sharedRules() + [
            'body' => ['nullable', 'string', 'max:50000'],
        ];
    }
}
