<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Media;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreatesUsers;
use Tests\TestCase;

class MediaTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    public function test_editor_can_upload_a_valid_image(): void
    {
        $this->actingAsEditor();

        $res = $this->postJson('/api/v1/admin/media', ['file' => UploadedFile::fake()->image('cover.png', 200, 100), 'alt_text' => 'Cover'])
            ->assertCreated()->assertJsonStructure(['data' => ['id', 'url', 'mime_type', 'size']]);

        Storage::disk('public')->assertExists(Media::find($res->json('data.id'))->path);
    }

    public function test_rejects_wrong_type_and_oversized_files(): void
    {
        $this->actingAsEditor();

        $this->postJson('/api/v1/admin/media', ['file' => UploadedFile::fake()->create('doc.pdf', 50, 'application/pdf')])
            ->assertStatus(422)->assertJsonValidationErrors('file');
        $this->postJson('/api/v1/admin/media', ['file' => UploadedFile::fake()->create('shell.php', 5, 'application/x-php')])
            ->assertStatus(422);
        $this->postJson('/api/v1/admin/media', ['file' => UploadedFile::fake()->image('big.png')->size(3000)])
            ->assertStatus(422);
    }

    public function test_guest_cannot_upload(): void
    {
        $this->postJson('/api/v1/admin/media', [])->assertUnauthorized();
    }

    public function test_used_media_cannot_be_deleted(): void
    {
        $this->actingAsEditor();
        $media = Media::create(['original_name' => 'a.png', 'path' => 'media/a.png', 'disk' => 'public', 'mime_type' => 'image/png', 'size' => 10]);
        $course = new Course(['title' => 'With cover', 'level' => 'beginner', 'status' => 'draft', 'cover_media_id' => $media->id]);
        $course->save();

        $this->deleteJson("/api/v1/admin/media/{$media->id}")->assertStatus(409)->assertJsonStructure(['message']);
        $this->assertDatabaseHas('media', ['id' => $media->id]);

        $course->update(['cover_media_id' => null]);
        $this->deleteJson("/api/v1/admin/media/{$media->id}")->assertNoContent();
        $this->assertDatabaseMissing('media', ['id' => $media->id]);
    }
}
