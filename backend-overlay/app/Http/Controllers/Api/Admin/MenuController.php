<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\MenuRequest;
use App\Models\MenuItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class MenuController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => MenuItem::orderBy('location')->orderBy('position')->get()]);
    }

    /** Replace the whole menu in one transaction; array order becomes position. */
    public function update(MenuRequest $request): JsonResponse
    {
        DB::transaction(function () use ($request) {
            MenuItem::query()->delete();
            foreach ($request->validated('items') as $position => $item) {
                MenuItem::create($item + ['position' => $position, 'is_active' => true]);
            }
        });

        return $this->show();
    }
}
