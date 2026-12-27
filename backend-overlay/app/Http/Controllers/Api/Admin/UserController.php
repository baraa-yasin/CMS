<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('viewAny', User::class);

        return UserResource::collection(User::orderBy('name')->paginate($this->perPage(20)));
    }

    public function show(int $id): UserResource
    {
        $user = User::findOrFail($id);
        $this->authorize('view', $user);

        return new UserResource($user);
    }

    public function store(UserRequest $request): UserResource
    {
        $this->authorize('create', User::class);

        return new UserResource(User::create($request->validated()));
    }

    public function update(UserRequest $request, int $id): UserResource
    {
        $user = User::findOrFail($id);
        $this->authorize('update', $user);

        $data = $request->validated();
        $isSelf = $request->user()->is($user);

        if ($isSelf && (($data['role'] ?? $user->role) !== User::ROLE_ADMIN || ($data['is_active'] ?? true) === false)) {
            throw ValidationException::withMessages(['role' => 'You cannot demote or deactivate your own account.']);
        }
        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        if (! $user->is_active) {
            $user->tokens()->delete(); // deactivated users lose access immediately
        }

        return new UserResource($user);
    }

    public function destroy(int $id): Response
    {
        $user = User::findOrFail($id);
        $this->authorize('delete', $user);
        $user->tokens()->delete();
        $user->delete();

        return response()->noContent();
    }
}
