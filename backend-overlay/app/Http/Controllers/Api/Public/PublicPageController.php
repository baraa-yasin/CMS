<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Resources\PageResource;
use App\Models\Page;

/** Pages (About, Privacy, Terms) are fetched by slug only; there is no public listing. */
class PublicPageController extends PublicContentController
{
    protected function model(): string { return Page::class; }
    protected function resource(): string { return PageResource::class; }
}
