<?php

namespace App\Models;

use App\Concerns\HasSlug;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasSlug;

    public const TYPES = ['course', 'post'];

    protected $fillable = ['name', 'slug', 'type', 'description'];

    public function slugSourceColumn(): string
    {
        return 'name';
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }
}
