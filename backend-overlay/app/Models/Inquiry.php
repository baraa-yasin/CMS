<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Inquiry extends Model
{
    public const STATUSES = ['new', 'in_progress', 'resolved'];

    protected $fillable = ['course_id', 'name', 'email', 'phone', 'subject', 'message'];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}
