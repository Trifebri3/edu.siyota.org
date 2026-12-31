<?php

namespace App\Support;

class HtmlSanitizer
{
    /**
     * Strip dangerous tags and inline JS event handlers from rich text / forum HTML.
     */
    public static function clean(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        $allowedTags = '<p><br><strong><em><u><s><h1><h2><h3><h4><ul><ol><li><blockquote><code><pre><a>';
        $stripped = strip_tags($html, $allowedTags);

        // Remove inline event handlers (onclick, onerror, onload, etc.) and javascript: URIs
        $stripped = preg_replace('/\son\w+\s*=\s*(["\']).*?\1/i', '', $stripped) ?? $stripped;
        $stripped = preg_replace('/\son\w+\s*=\s*[^\s>]+/i', '', $stripped) ?? $stripped;
        $stripped = preg_replace('/href\s*=\s*(["\'])\s*javascript:.*?\1/i', 'href="#"', $stripped) ?? $stripped;

        return trim($stripped);
    }
}
