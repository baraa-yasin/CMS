<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;

/** Read-only public listing/detail. Only published rows are ever reachable. */
abstract class PublicContentController extends Controller
{
    /** @return class-string<Model> */
    abstract protected function model(): string;

    /** @return class-string<JsonResource> */
    abstract protected function resource(): string;

    protected function with(): array
    {
        return [];
    }

    protected function filter(Builder $query, Request $request): Builder
    {
        return $query->when($request->query('q'), fn ($q, $term) => $q->where('title', 'like', $this->likeTerm($term)));
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $model = $this->model();
        $resource = $this->resource();

        $items = $this->filter($model::published()->with($this->with()), $request)
            ->orderByDesc('published_at')
            ->paginate($this->perPage(9))
            ->withQueryString();

        return $resource::collection($items);
    }

    public function show(string $slug): JsonResource
    {
        $model = $this->model();
        $resource = $this->resource();

        return new $resource($model::published()->with($this->with())->where('slug', $slug)->firstOrFail());
    }
}
