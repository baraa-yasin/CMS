<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\InquiryStatusRequest;
use App\Http\Resources\InquiryResource;
use App\Models\Inquiry;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class InquiryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Inquiry::class);

        $items = Inquiry::with('course:id,title')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('q'), function ($q, $term) {
                $like = $this->likeTerm($term);
                $q->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like)->orWhere('subject', 'like', $like));
            })
            ->latest()
            ->paginate($this->perPage(15))
            ->withQueryString();

        return InquiryResource::collection($items);
    }

    public function show(int $id): InquiryResource
    {
        $inquiry = Inquiry::with('course:id,title')->findOrFail($id);
        $this->authorize('view', $inquiry);

        return new InquiryResource($inquiry);
    }

    public function updateStatus(InquiryStatusRequest $request, int $id): InquiryResource
    {
        $inquiry = Inquiry::findOrFail($id);
        $this->authorize('update', $inquiry);
        $inquiry->status = $request->validated('status');
        $inquiry->save();

        return new InquiryResource($inquiry->load('course:id,title'));
    }

    public function destroy(int $id): Response
    {
        $inquiry = Inquiry::findOrFail($id);
        $this->authorize('delete', $inquiry);
        $inquiry->delete();

        return response()->noContent();
    }
}
