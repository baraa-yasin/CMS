<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesUsers;
use Tests\TestCase;

class CmsContentTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_editor_creates_a_draft_course_with_generated_slug(): void
    {
        $this->actingAsEditor();

        $this->postJson('/api/v1/admin/courses', $this->coursePayload())
            ->assertCreated()
            ->assertJsonPath('data.slug', 'intro-to-laravel')
            ->assertJsonPath('data.status', 'draft');

        $this->assertDatabaseHas('courses', ['slug' => 'intro-to-laravel', 'published_at' => null]);
    }

    public function test_duplicate_titles_get_unique_slugs(): void
    {
        $this->actingAsEditor();

        $this->postJson('/api/v1/admin/courses', $this->coursePayload());
        $this->postJson('/api/v1/admin/courses', $this->coursePayload())->assertJsonPath('data.slug', 'intro-to-laravel-2');
    }

    public function test_validation_errors_use_the_standard_422_shape(): void
    {
        $this->actingAsEditor();
        $postCategory = Category::create(['name' => 'News', 'type' => 'post']);

        $this->postJson('/api/v1/admin/courses', ['level' => 'wizard', 'status' => 'archived', 'price' => -5, 'category_id' => $postCategory->id])
            ->assertStatus(422)
            ->assertJsonStructure(['message', 'errors'])
            ->assertJsonValidationErrors(['title', 'level', 'status', 'price', 'category_id']);
    }

    public function test_draft_is_hidden_publicly_until_published_then_hidden_again(): void
    {
        $this->actingAsEditor();
        $id = $this->postJson('/api/v1/admin/courses', $this->coursePayload())->json('data.id');

        $this->getJson('/api/v1/courses')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/courses/intro-to-laravel')->assertNotFound();

        $this->postJson("/api/v1/admin/courses/{$id}/publish")->assertOk()->assertJsonPath('data.status', 'published');
        $this->getJson('/api/v1/courses')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/courses/intro-to-laravel')->assertOk()->assertJsonPath('data.title', 'Intro to Laravel');

        $this->postJson("/api/v1/admin/courses/{$id}/unpublish")->assertOk();
        $this->getJson('/api/v1/courses/intro-to-laravel')->assertNotFound();
    }

    public function test_creating_directly_as_published_sets_published_at(): void
    {
        $this->actingAsEditor();

        $this->postJson('/api/v1/admin/courses', $this->coursePayload(['status' => 'published']))->assertCreated();

        $this->assertNotNull(Course::first()->published_at);
    }

    public function test_public_responses_do_not_expose_admin_fields(): void
    {
        $this->actingAsEditor();
        $this->postJson('/api/v1/admin/courses', $this->coursePayload(['status' => 'published', 'description' => 'Long text']));

        $list = $this->getJson('/api/v1/courses')->assertOk();
        $list->assertJsonMissingPath('data.0.status')->assertJsonMissingPath('data.0.description');

        $this->getJson('/api/v1/courses/intro-to-laravel')->assertJsonPath('data.description', 'Long text')->assertJsonMissingPath('data.status');
    }

    public function test_public_course_listing_supports_search_filter_and_pagination(): void
    {
        $prog = Category::create(['name' => 'Programming', 'type' => 'course']);
        $design = Category::create(['name' => 'Design', 'type' => 'course']);
        foreach (range(1, 11) as $i) {
            (new Course(['title' => "Code {$i}", 'category_id' => $prog->id, 'level' => 'beginner', 'status' => 'published']))->save();
        }
        (new Course(['title' => 'Logo Design', 'category_id' => $design->id, 'level' => 'advanced', 'status' => 'published']))->save();

        $this->getJson('/api/v1/courses?per_page=5')->assertOk()->assertJsonCount(5, 'data')->assertJsonPath('meta.total', 12)->assertJsonPath('meta.last_page', 3);
        $this->getJson('/api/v1/courses?category=design')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/courses?q=logo')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/courses?level=advanced')->assertJsonCount(1, 'data');
    }

    public function test_search_treats_like_wildcards_literally(): void
    {
        (new Course(['title' => 'Plain', 'level' => 'beginner', 'status' => 'published']))->save();

        $this->getJson('/api/v1/courses?q=%25')->assertJsonCount(0, 'data');
    }

    public function test_editor_can_update_slug_and_seo_and_delete(): void
    {
        $this->actingAsEditor();
        $id = $this->postJson('/api/v1/admin/courses', $this->coursePayload())->json('data.id');

        $this->putJson("/api/v1/admin/courses/{$id}", $this->coursePayload(['slug' => 'laravel-101', 'seo_title' => 'Learn Laravel', 'seo_description' => 'A practical intro.']))
            ->assertOk()->assertJsonPath('data.slug', 'laravel-101')->assertJsonPath('data.seo_title', 'Learn Laravel');

        $this->deleteJson("/api/v1/admin/courses/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('courses', ['id' => $id]);
    }

    public function test_posts_and_pages_follow_the_same_publish_rules(): void
    {
        $this->actingAsEditor();

        $this->postJson('/api/v1/admin/posts', ['title' => 'Hello', 'body' => 'Body', 'status' => 'draft'])->assertCreated();
        $this->postJson('/api/v1/admin/pages', ['title' => 'Privacy', 'body' => 'Text', 'status' => 'draft'])->assertCreated();

        $this->getJson('/api/v1/posts')->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/pages/privacy')->assertNotFound();

        Post::first()->update(['status' => 'published']);
        Page::first()->update(['status' => 'published']);

        $this->getJson('/api/v1/posts/hello')->assertOk()->assertJsonPath('data.body', 'Body');
        $this->getJson('/api/v1/pages/privacy')->assertOk();
    }

    public function test_unknown_slug_returns_clean_404_without_leaking_model_names(): void
    {
        $this->getJson('/api/v1/courses/does-not-exist')->assertNotFound()->assertExactJson(['message' => 'Resource not found.']);
    }

    public function test_category_crud_and_nullable_on_delete(): void
    {
        $this->actingAsEditor();
        $catId = $this->postJson('/api/v1/admin/categories', ['name' => 'Data', 'type' => 'course'])->assertCreated()->json('data.id');
        $courseId = $this->postJson('/api/v1/admin/courses', $this->coursePayload(['category_id' => $catId]))->assertCreated()->json('data.id');

        $this->deleteJson("/api/v1/admin/categories/{$catId}")->assertNoContent();

        $this->assertNull(Course::find($courseId)->category_id);
    }

    public function test_dashboard_reports_counts(): void
    {
        (new Course(['title' => 'A', 'level' => 'beginner', 'status' => 'published']))->save();
        (new Course(['title' => 'B', 'level' => 'beginner', 'status' => 'draft']))->save();
        $this->actingAsEditor();

        $this->getJson('/api/v1/admin/dashboard')->assertOk()
            ->assertJsonPath('data.counts.courses.total', 2)
            ->assertJsonPath('data.counts.courses.published', 1)
            ->assertJsonPath('data.counts.courses.draft', 1);
    }
}
