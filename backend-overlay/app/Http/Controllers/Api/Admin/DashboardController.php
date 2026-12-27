<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Inquiry;
use App\Models\Media;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $this->authorize('viewAny', Course::class);

        $breakdown = fn (string $model) => [
            'total' => $model::count(),
            'published' => $model::published()->count(),
            'draft' => $model::where('status', 'draft')->count(),
        ];

        return response()->json(['data' => [
            'counts' => [
                'courses' => $breakdown(Course::class),
                'posts' => $breakdown(Post::class),
                'pages' => $breakdown(Page::class),
                'media' => Media::count(),
                'inquiries_total' => Inquiry::count(),
                'inquiries_new' => Inquiry::where('status', 'new')->count(),
            ],
            'recent' => [
                'courses' => Course::latest('updated_at')->limit(5)->get(['id', 'title', 'status', 'updated_at']),
                'posts' => Post::latest('updated_at')->limit(5)->get(['id', 'title', 'status', 'updated_at']),
                'inquiries' => Inquiry::latest()->limit(5)->get(['id', 'name', 'subject', 'status', 'created_at']),
            ],
        ]]);
    }
}
