<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SettingsRequest;
use App\Models\Media;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;

class SettingController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->payload()]);
    }

    public function update(SettingsRequest $request): JsonResponse
    {
        Setting::put($request->validated());

        return response()->json(['data' => $this->payload()]);
    }

    private function payload(): array
    {
        $settings = Setting::allKeyed();
        $logo = isset($settings['logo_media_id']) ? Media::find($settings['logo_media_id']) : null;

        return $settings + ['logo_url' => $logo?->url];
    }
}
