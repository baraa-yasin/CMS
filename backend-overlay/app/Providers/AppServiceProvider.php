<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\Course;
use App\Models\Inquiry;
use App\Models\Media;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use App\Policies\ContentPolicy;
use App\Policies\InquiryPolicy;
use App\Policies\UserPolicy;
use App\Services\Ai\AnthropicTextGenerator;
use App\Services\Ai\GeminiTextGenerator;
use App\Services\Ai\OllamaTextGenerator;
use App\Services\Ai\TemplateTextGenerator;
use App\Services\Ai\TextGenerator;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(TextGenerator::class, function ($app) {
            return $app->make(match (config('ai.provider')) {
                'templates' => TemplateTextGenerator::class,
                'ollama' => OllamaTextGenerator::class,
                'gemini' => GeminiTextGenerator::class,
                'anthropic' => AnthropicTextGenerator::class,
                default => throw new \InvalidArgumentException('Unknown AI provider.'),
            });
        });
    }

    public function boot(): void
    {
        foreach ([Course::class, Post::class, Page::class, Category::class, Media::class] as $model) {
            Gate::policy($model, ContentPolicy::class);
        }
        Gate::policy(Inquiry::class, InquiryPolicy::class);
        Gate::policy(User::class, UserPolicy::class);

        Gate::define('manage-site', fn (User $user) => $user->isAdmin());
        Gate::define('use-ai', fn (User $user) => $user->canManageContent());

        RateLimiter::for('login', fn (Request $r) => Limit::perMinute(5)->by($r->ip().'|'.strtolower((string) $r->input('email'))));
        RateLimiter::for('inquiries', fn (Request $r) => Limit::perMinute(5)->by($r->ip()));
        RateLimiter::for('ai', fn (Request $r) => Limit::perMinute(10)->by((string) $r->user()?->id));
        RateLimiter::for('api', fn (Request $r) => Limit::perMinute(120)->by($r->user()?->id ?: $r->ip()));
    }
}
