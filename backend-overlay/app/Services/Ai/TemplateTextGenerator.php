<?php

namespace App\Services\Ai;

class TemplateTextGenerator implements TextGenerator
{
    public function generate(string $system, string $prompt): string
    {
        $title = preg_match('/^Title:\s*(.+)$/m', $prompt, $matches) ? trim($matches[1]) : 'Course';
        $ar = str_contains($system, 'Arabic');
        if (str_contains($prompt, 'seo_title')) {
            return json_encode([
                'seo_title' => mb_substr($title, 0, 60),
                'seo_description' => mb_substr($ar ? "تعرّف على $title واكتشف تفاصيله مع أكاديمية هورايزن." : "Explore $title and discover more at Horizon Academy.", 0, 155),
            ], JSON_UNESCAPED_UNICODE);
        }
        if (str_contains($prompt, 'Summarise')) {
            $content = preg_match('/^Content:\s*(.+?)(?:\n<\/input>|\z)/ms', $prompt, $body) ? trim($body[1]) : '';
            $content = trim(strip_tags($content));
            return $content !== '' ? mb_substr($content, 0, 300) : ($ar ? "نظرة على $title من أكاديمية هورايزن." : "An overview of $title from Horizon Academy.");
        }
        return $ar
            ? "يقدم هذا المساق مقدمة إلى $title، مع التركيز على المفاهيم الأساسية وتطبيقها في أمثلة عملية.\n\nيستكشف المتعلمون الموضوع تدريجيًا ويطورون فهمهم من خلال التدريب والممارسة."
            : "This course introduces $title, focusing on fundamental concepts and practical examples.\n\nLearners explore the topic step by step and develop their understanding through practice.";
    }
}
