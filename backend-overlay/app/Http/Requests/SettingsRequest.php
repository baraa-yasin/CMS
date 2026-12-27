<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    public function rules(): array
    {
        return [
            'site_name' => ['sometimes', 'required', 'string', 'max:120'],
            'tagline' => ['sometimes', 'nullable', 'string', 'max:200'],
            'footer_text' => ['sometimes', 'nullable', 'string', 'max:500'],
            'contact_email' => ['sometimes', 'nullable', 'email', 'max:190'],
            'contact_phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'contact_address' => ['sometimes', 'nullable', 'string', 'max:255'],
            'logo_media_id' => ['sometimes', 'nullable', 'exists:media,id'],
            'social_facebook' => ['sometimes', 'nullable', 'url', 'max:255'],
            'social_instagram' => ['sometimes', 'nullable', 'url', 'max:255'],
            'social_linkedin' => ['sometimes', 'nullable', 'url', 'max:255'],
        ];
    }
}
