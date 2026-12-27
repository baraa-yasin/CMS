<?php

namespace Database\Seeders;

use App\Models\MenuItem;
use App\Models\Setting;
use Illuminate\Database\Seeder;

class SiteSeeder extends Seeder
{
    public function run(): void
    {
        Setting::put([
            'site_name' => 'Horizon Academy',
            'tagline' => 'Practical skills for tomorrow\'s careers',
            'footer_text' => '© Horizon Academy. All rights reserved.',
            'contact_email' => 'info@horizon-academy.test',
            'contact_phone' => '+970 9 000 0000',
            'contact_address' => '12 Example Street, Your City',
            'social_facebook' => 'https://facebook.com/horizon-academy',
            'social_instagram' => 'https://instagram.com/horizon-academy',
            'social_linkedin' => 'https://linkedin.com/company/horizon-academy',
        ]);

        MenuItem::query()->delete();
        $items = [
            ['header', 'Home', '/'], ['header', 'Courses', '/courses'], ['header', 'Blog', '/blog'],
            ['header', 'About', '/about'], ['header', 'Contact', '/contact'],
            ['footer', 'Privacy Policy', '/privacy'], ['footer', 'Terms of Use', '/terms'], ['footer', 'Contact', '/contact'],
        ];
        foreach ($items as $i => [$location, $label, $url]) {
            MenuItem::create(compact('location', 'label', 'url') + ['position' => $i, 'is_active' => true]);
        }
    }
}
