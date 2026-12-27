<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\Inquiry;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;

class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@academy.test')->first();

        $cat = [];
        foreach ([['Programming', 'course'], ['Design', 'course'], ['Business', 'course'], ['Languages', 'course'],
                  ['News', 'post'], ['Guides', 'post'], ['Events', 'post']] as [$name, $type]) {
            $cat[$name] = Category::firstOrCreate(['name' => $name, 'type' => $type]);
        }

        // [title, category, level, hours, price, featured, status, summary]
        $courses = [
            ['Full Stack Web Development with Laravel and Next.js', 'Programming', 'intermediate', 120, 450, true, 'published', 'Build complete database-driven websites with a Laravel API and a Next.js frontend.'],
            ['Python for Beginners', 'Programming', 'beginner', 40, 150, true, 'published', 'Start programming with Python through hands-on exercises.'],
            ['UI/UX Design Fundamentals', 'Design', 'beginner', 50, 200, true, 'published', 'Learn user research, wireframing and visual design principles.'],
            ['Digital Marketing Essentials', 'Business', 'beginner', 30, 120, false, 'published', 'SEO, social media and analytics for small businesses.'],
            ['Project Management Exam Prep', 'Business', 'advanced', 60, 300, false, 'published', 'Structured preparation for professional project management certification.'],
            ['Business English', 'Languages', 'intermediate', 45, 130, false, 'published', 'Workplace communication, emails and presentations in English.'],
            ['Advanced JavaScript', 'Programming', 'advanced', 60, 250, false, 'published', 'Async patterns, modules, performance and testing.'],
            ['Data Analysis with Excel and SQL', 'Business', 'intermediate', 50, 220, false, 'draft', 'Draft course used to demonstrate that unpublished content stays hidden.'],
        ];
        foreach ($courses as [$title, $category, $level, $hours, $price, $featured, $status, $summary]) {
            $course = new Course([
                'title' => $title, 'category_id' => $cat[$category]->id, 'level' => $level,
                'duration_hours' => $hours, 'price' => $price, 'is_featured' => $featured, 'status' => $status,
                'summary' => $summary,
                'description' => "{$summary}\n\nThis course combines short lectures with practical projects and mentor feedback.\n\n**What you will learn**\n\n- Core concepts and vocabulary\n- Real-world workflows\n- A portfolio-ready final project",
                'seo_title' => mb_substr($title, 0, 60), 'seo_description' => mb_substr($summary, 0, 155),
            ]);
            $course->created_by = $admin?->id;
            $course->save();
        }

        $posts = [
            ['Welcome to Horizon Academy', 'News', 'published', 'We are opening our doors with a new catalogue of practical courses.'],
            ['How to Choose Your First Programming Language', 'Guides', 'published', 'A short guide to picking a language based on your goals.'],
            ['Spring Open Day Announced', 'Events', 'published', 'Meet our instructors and try a free taster session.'],
            ['Five Habits of Effective Learners', 'Guides', 'published', 'Small daily routines that make a big difference.'],
            ['Upcoming Course Roadmap (draft)', 'News', 'draft', 'Internal draft: not visible on the public site.'],
        ];
        foreach ($posts as [$title, $category, $status, $excerpt]) {
            $post = new Post([
                'title' => $title, 'category_id' => $cat[$category]->id, 'status' => $status, 'excerpt' => $excerpt,
                'body' => "{$excerpt}\n\nThis is seeded demo content. Edit or replace it from the admin dashboard.\n\n## Key points\n\n- Clear goals\n- Consistent practice\n- Feedback from mentors",
                'seo_title' => mb_substr($title, 0, 60), 'seo_description' => mb_substr($excerpt, 0, 155),
            ]);
            $post->author_id = $admin?->id;
            $post->save();
        }

        $pages = [
            ['About Us', 'about', "Horizon Academy is a training centre focused on practical, career-oriented skills.\n\n## Our mission\n\nTo make high-quality technical and professional education accessible.\n\n## Our vision\n\nA community of confident, job-ready learners."],
            ['Privacy Policy', 'privacy', "We collect only the information you submit through our contact form and use it to respond to you.\n\nWe do not sell personal data. Contact us to request deletion."],
            ['Terms of Use', 'terms', "By using this website you agree to use it lawfully.\n\nCourse information may change without notice."],
        ];
        foreach ($pages as [$title, $slug, $body]) {
            Page::updateOrCreate(['slug' => $slug], ['title' => $title, 'body' => $body, 'status' => 'published']);
        }

        foreach ([
            ['Lina Haddad', 'lina@example.test', 'Course start dates', 'When does the next Python cohort start?', 'new'],
            ['Omar Nasser', 'omar@example.test', 'Group discount', 'Do you offer discounts for groups of five?', 'in_progress'],
            ['Sara Khalil', 'sara@example.test', 'Certificate', 'Is the certificate recognised by employers?', 'resolved'],
        ] as [$name, $email, $subject, $message, $status]) {
            $inquiry = new Inquiry(compact('name', 'email', 'subject', 'message'));
            $inquiry->status = $status;
            $inquiry->save();
        }
    }
}
