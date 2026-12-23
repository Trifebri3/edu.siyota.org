<?php

namespace App\Http\Controllers;

use App\Models\Content;
use App\Models\ContentBlock;
use App\Models\LearningPath;
use App\Models\LearningPathItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StudioController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user && $user->canAccessStudio(), 403, 'Akses khusus Admin Edu / Fasilitator.');

        return Inertia::render('Studio', [
            'contents' => Content::with('blocks')->latest()->get(),
            'paths' => LearningPath::with('items.content:id,title,estimated_minutes')->latest()->get(),
        ]);
    }

    public function storeContent(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->canAccessStudio(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'pillar' => ['nullable', 'string', 'max:80'],
            'estimated_minutes' => ['required', 'integer', 'min:1', 'max:600'],
            'blocks' => ['required', 'array', 'min:1'],
            'blocks.*.block_type' => ['required', 'in:heading,article,video,image,pdf,audio,presentation,quiz,assignment,discussion,reflection,external_link,survey'],
            'blocks.*.payload' => ['required', 'array'],
        ]);

        $content = Content::create([
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']).'-'.Str::lower(Str::random(5)),
            'pillar' => $validated['pillar'] ?? 'General',
            'estimated_minutes' => $validated['estimated_minutes'],
            'status' => 'published',
            'created_by' => $user->core_user_id,
        ]);

        foreach ($validated['blocks'] as $idx => $block) {
            ContentBlock::create([
                'content_id' => $content->id,
                'block_type' => $block['block_type'],
                'position' => $idx + 1,
                'payload' => $block['payload'],
            ]);
        }

        return back()->with('flash_success', "Materi modular '{$content->title}' berhasil dibuat di Content Studio.");
    }

    public function addPathItem(Request $request, LearningPath $path): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user && $user->canAccessStudio(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'item_type' => ['required', 'in:content,assignment,quiz,live_session,reflection,survey'],
            'content_id' => ['nullable', 'uuid', 'exists:contents,id'],
            'is_required' => ['boolean'],
        ]);

        $nextPos = ((int) $path->items()->max('position')) + 1;

        LearningPathItem::create([
            'learning_path_id' => $path->id,
            'item_type' => $validated['item_type'],
            'content_id' => $validated['content_id'] ?? null,
            'title' => $validated['title'],
            'position' => $nextPos,
            'is_required' => $validated['is_required'] ?? true,
        ]);

        return back()->with('flash_success', 'Komponen ditambahkan ke Learning Path.');
    }
}
