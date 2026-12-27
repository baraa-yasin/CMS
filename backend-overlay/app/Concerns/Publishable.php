<?php

namespace App\Concerns;

use Illuminate\Database\Eloquent\Builder;

/** Draft/publish workflow: only "published" rows are ever public. */
trait Publishable
{
    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';

    protected static function bootPublishable(): void
    {
        static::saving(function ($model) {
            if ($model->status === self::STATUS_PUBLISHED && ! $model->published_at) {
                $model->published_at = now();
            }
            if ($model->status === self::STATUS_DRAFT) {
                $model->published_at = null;
            }
        });
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }
}
