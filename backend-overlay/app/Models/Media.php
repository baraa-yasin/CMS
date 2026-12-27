<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = ['original_name', 'path', 'disk', 'mime_type', 'size', 'alt_text'];

    public function getUrlAttribute(): string
    {
        return Storage::disk($this->disk)->url($this->path);
    }

    /** True when any content or setting still points at this file. */
    public function isInUse(): bool
    {
        return Course::where('cover_media_id', $this->id)->exists()
            || Post::where('cover_media_id', $this->id)->exists()
            || Setting::where('key', 'logo_media_id')->where('value', (string) $this->id)->exists();
    }
}
