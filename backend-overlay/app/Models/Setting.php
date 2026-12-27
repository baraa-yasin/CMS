<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    /** Keys an admin may edit. Anything else is rejected by validation. */
    public const KEYS = [
        'site_name', 'tagline', 'footer_text', 'contact_email', 'contact_phone',
        'contact_address', 'logo_media_id', 'social_facebook', 'social_instagram', 'social_linkedin',
    ];

    protected $primaryKey = 'key';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = ['key', 'value'];

    public static function allKeyed(): array
    {
        return static::query()->pluck('value', 'key')->all();
    }

    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            static::updateOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
