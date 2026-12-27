<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/** DEMO accounts only. Override the password with SEED_PASSWORD; never reuse it in production. */
class UserSeeder extends Seeder
{
    public function run(): void
    {
        $password = env('SEED_PASSWORD', 'Password123!');

        foreach ([
            ['Academy Admin', 'admin@academy.test', User::ROLE_ADMIN],
            ['Academy Editor', 'editor@academy.test', User::ROLE_EDITOR],
        ] as [$name, $email, $role]) {
            User::updateOrCreate(['email' => $email], [
                'name' => $name, 'password' => $password, 'role' => $role, 'is_active' => true,
            ]);
        }
    }
}
