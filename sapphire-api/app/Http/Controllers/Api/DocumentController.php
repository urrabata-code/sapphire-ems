<?php

namespace App\Http\Controllers\Api;

use App\Services\Notifier;
use App\Http\Controllers\Controller;
use App\Models\EmployeeDocument;
use App\Models\User;
use App\Services\Base64Upload;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class DocumentController extends Controller
{
    public function store(Request $request, User $employee)
    {
        $viewer = $request->user();
        abort_unless($viewer->isAdmin() || $viewer->id === $employee->id, 403);
        $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'file' => ['required', 'array'],
            'file.data' => ['required', 'string'],
            'file.name' => ['nullable', 'string', 'max:191'],
        ]);

        $stored = Base64Upload::store($request->input('file'), 'local', 'documents/'.$employee->id, Base64Upload::DOC_MIMES, 5 * 1048576);
        $doc = EmployeeDocument::create([
            'user_id' => $employee->id,
            'title' => $request->input('title'),
            'file_path' => $stored['path'],
            'original_name' => $stored['name'],
            'mime' => $stored['mime'],
            'size_bytes' => $stored['size'],
            'status' => $viewer->isAdmin() ? 'verified' : 'pending',
            'uploaded_by' => $viewer->id,
        ]);
        if (! $viewer->isAdmin()) {
            Notifier::send(Notifier::hrUsers(), 'New document to verify', "{$employee->name} uploaded \"{$doc->title}\". Open their profile → Documents to verify it.", 'employees');
        } elseif ($viewer->id !== $employee->id) {
            Notifier::send($employee, 'Document added to your profile', "HR added \"{$doc->title}\" to your documents.", 'profile');
        }

        return response()->json(['document' => $doc->toApi(), 'message' => 'Document uploaded.'], 201);
    }

    public function update(Request $request, EmployeeDocument $document)
    {
        $old = $document->status;
        $document->update($request->validate(['status' => ['required', Rule::in(['pending', 'verified', 'rejected'])]]));
        $owner = $document->user;
        if ($owner && $document->status !== $old && $owner->id !== $request->user()->id) {
            if ($document->status === 'verified') {
                Notifier::send($owner, 'Document verified', "HR verified your document \"{$document->title}\".", 'profile');
            } elseif ($document->status === 'rejected') {
                Notifier::send($owner, 'Document rejected', "HR could not accept your document \"{$document->title}\". Please upload a new copy.", 'profile', [
                    'heading' => 'Please upload a new copy of a document', 'subject' => "Document rejected: {$document->title}", 'kicker' => 'Documents', 'tone' => 'error',
                    'intro' => "{$request->user()->name} could not accept one of your documents.",
                    'rows' => [['Document', $document->title], ['File', $document->original_name], ['Uploaded', $document->created_at?->format('d M Y')]],
                    'outro' => 'Open Sapphire EMS → My Profile → Documents and upload a clear, complete copy. Ask HR if you are not sure what is needed.',
                ], 'documents');
            }
        }

        return response()->json(['document' => $document->toApi(), 'message' => 'Document status updated.']);
    }

    public function download(Request $request, EmployeeDocument $document)
    {
        $viewer = $request->user();
        abort_unless($viewer->isAdmin() || $viewer->id === $document->user_id, 403);
        abort_unless(Storage::disk('local')->exists($document->file_path), 404, 'File missing.');

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }

    public function destroy(EmployeeDocument $document)
    {
        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return response()->json(['message' => 'Document deleted.']);
    }
}
