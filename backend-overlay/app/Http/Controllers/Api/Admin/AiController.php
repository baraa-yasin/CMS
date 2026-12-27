<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AiGenerateRequest;
use App\Services\Ai\AiContentService;
use Illuminate\Http\JsonResponse;

class AiController extends Controller
{
    /**
     * Returns a SUGGESTION only. Nothing is saved or published here:
     * the editor must review it and save through the normal CMS endpoints.
     */
    public function generate(AiGenerateRequest $request, AiContentService $ai): JsonResponse
    {
        $result = $ai->generate($request->user(), $request->validated());

        return response()->json(['data' => $result]);
    }
}
