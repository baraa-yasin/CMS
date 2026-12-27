<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\InquiryRequest;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;

class PublicInquiryController extends Controller
{
    /** Write-only: the public can submit but never read stored inquiries. */
    public function store(InquiryRequest $request): JsonResponse
    {
        Inquiry::create($request->validated());

        return response()->json(['message' => 'Thank you. We will get back to you soon.'], 201);
    }
}
