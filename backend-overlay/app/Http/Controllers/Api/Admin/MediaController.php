<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\MediaUploadRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Media::class);

        return MediaResource::collection(Media::latest()->paginate($this->perPage(24)));
    }

    public function store(MediaUploadRequest $request): JsonResponse
    {
        $this->authorize('create', Media::class);
        $file = $request->file('file');

        $media = new Media([
            'original_name' => Str::limit(basename($file->getClientOriginalName()), 250, ''),
            'path' => $file->store('media', 'public'), // random hashed filename
            'disk' => 'public',
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'alt_text' => $request->input('alt_text'),
        ]);
        $media->uploaded_by = $request->user()->id;
        $media->save();

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function destroy(int $id): JsonResponse|\Illuminate\Http\Response
    {
        $media = Media::findOrFail($id);
        $this->authorize('delete', $media);

        if ($media->isInUse()) {
            return response()->json(['message' => 'This file is used by content and cannot be deleted.'], 409);
        }

        Storage::disk($media->disk)->delete($media->path);
        $media->delete();

        return response()->noContent();
    }
}
