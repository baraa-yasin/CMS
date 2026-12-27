<?php

namespace App\Models;

use App\Concerns\HasSlug;
use App\Concerns\Publishable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Course extends Model
{
    use HasSlug, Publishable;

    public const LEVELS = ['beginner', 'intermediate', 'advanced'];

    protected $fillable = [
        'category_id', 'cover_media_id', 'title', 'slug', 'summary', 'description',
        'level', 'duration_hours', 'price', 'is_featured', 'status',
        'seo_title', 'seo_description',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_featured' => 'boolean',
            'duration_hours' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
