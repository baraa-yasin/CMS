<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Response;

/** Shared CRUD + draft/publish workflow for courses, posts and pages. */
abstract class AdminContentController extends Controller
{
    /** @return class-string<Model> */
    abstract protected function model(): string;

    /** @return class-string<JsonResource> */
    abstract protected function resource(): string;

    protected function with(): array
    {
        return [];
    }

    /** Column that records who created the row, if any. */
    protected function ownerColumn(): ?string
    {
        return null;
    }

    protected function filter(Builder $query, Request $request): Builder
    {
        return $query
            ->when($request->query('status'), fn ($q, $status) => $q->where('status', $status))
            ->when($request->query('q'), fn ($q, $term) => $q->where('title', 'like', $this->likeTerm($term)));
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', $this->model());

        $model = $this->model();
        $resource = $this->resource();
        $items = $this->filter($model::query()->with($this->with()), $request)
            ->latest('updated_at')
            ->paginate($this->perPage(15))
            ->withQueryString();

        return $resource::collection($items);
    }

    public function show(int $id): JsonResource
    {
        $record = $this->find($id);
        $this->authorize('view', $record);

        return $this->respond($record);
    }

    public function destroy(int $id): Response
    {
        $record = $this->find($id);
        $this->authorize('delete', $record);
        $record->delete();

        return response()->noContent();
    }

    public function publish(int $id): JsonResource
    {
        return $this->changeStatus($id, 'published');
    }

    public function unpublish(int $id): JsonResource
    {
        return $this->changeStatus($id, 'draft');
    }

    /** Create or update from an already-validated Form Request. */
    protected function persist(FormRequest $request, ?int $id = null): JsonResponse
    {
        $model = $this->model();
        $record = $id ? $this->find($id) : new $model();
        $this->authorize($id ? 'update' : 'create', $record);

        $record->fill($request->validated());
        if (! $id && $this->ownerColumn()) {
            $record->{$this->ownerColumn()} = $request->user()->id;
        }
        $record->save();

        return $this->respond($record->refresh())->response()->setStatusCode($id ? 200 : 201);
    }

    private function changeStatus(int $id, string $status): JsonResource
    {
        $record = $this->find($id);
        $this->authorize('update', $record);
        $record->status = $status;
        $record->save();

        return $this->respond($record);
    }

    private function find(int $id): Model
    {
        $model = $this->model();

        return $model::with($this->with())->findOrFail($id);
    }

    private function respond(Model $record): JsonResource
    {
        $resource = $this->resource();

        return new $resource($record->loadMissing($this->with()));
    }
}
