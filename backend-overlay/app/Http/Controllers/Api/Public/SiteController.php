<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\MenuItem;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Arr;

/** Branding, footer content and navigation for the public layout. */
class SiteController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $settings = Setting::allKeyed();
        $logo = isset($settings['logo_media_id']) ? Media::find($settings['logo_media_id']) : null;

        $menu = MenuItem::where('is_active', true)->orderBy('position')->get(['location', 'label', 'url'])
            ->groupBy('location');

        return response()->json(['data' => [
            'settings' => Arr::except($settings, ['logo_media_id']) + ['logo_url' => $logo?->url],
            'menu' => [
                'header' => $menu->get('header', collect())->values(),
                'footer' => $menu->get('footer', collect())->values(),
            ],
        ]]);
    }
}
