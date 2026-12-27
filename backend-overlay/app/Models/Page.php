<?php

namespace App\Models;

use App\Concerns\HasSlug;
use App\Concerns\Publishable;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use HasSlug, Publishable;

    protected $fillable = ['title', 'slug', 'body', 'status', 'seo_title', 'seo_description'];

    protected function casts(): array
    {
        return ['published_at' => 'datetime'];
    }
}
