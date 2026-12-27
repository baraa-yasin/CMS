<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AdminCategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Category::class);

        return CategoryResource::collection(
            Category::query()
                ->when($request->query('type'), fn ($q, $type) => $q->where('type', $type))
                ->orderBy('name')
                ->paginate($this->perPage(50))
        );
    }

    public function show(int $id): CategoryResource
    {
        $category = Category::findOrFail($id);
        $this->authorize('view', $category);

        return new CategoryResource($category);
    }

    public function store(CategoryRequest $request): CategoryResource
    {
        $this->authorize('create', Category::class);

        return new CategoryResource(Category::create($request->validated()));
    }

    public function update(CategoryRequest $request, int $id): CategoryResource
    {
        $category = Category::findOrFail($id);
        $this->authorize('update', $category);
        $category->update($request->validated());

        return new CategoryResource($category);
    }

    public function destroy(int $id): Response
    {
        $category = Category::findOrFail($id);
        $this->authorize('delete', $category);
        $category->delete(); // FK is nullOnDelete: content becomes uncategorised

        return response()->noContent();
    }
}
