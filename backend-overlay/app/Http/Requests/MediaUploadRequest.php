<?php

namespace App\Http\Requests;

class MediaUploadRequest extends ManageContentRequest
{
    public function rules(): array
    {
        return [
            // "mimes" inspects the real file content, not just the extension.
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ];
    }
}
