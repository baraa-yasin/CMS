<?php

namespace App\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Editable slugs, always normalised and unique within the table. */
trait HasSlug
{
    public function slugSourceColumn(): string
    {
        return 'title';
    }

    protected static function bootHasSlug(): void
    {
        static::saving(function (Model $model) {
            $base = Str::slug($model->slug ?: (string) $model->{$model->slugSourceColumn()});
            $model->slug = static::uniqueSlug($base ?: Str::lower(Str::random(8)), $model);
        });
    }

    protected static function uniqueSlug(string $base, Model $model): string
    {
        $slug = $base;
        $suffix = 2;

        while (static::query()
            ->where('slug', $slug)
            ->when($model->exists, fn ($q) => $q->whereKeyNot($model->getKey()))
            ->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
