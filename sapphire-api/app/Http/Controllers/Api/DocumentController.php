<?php

namespace App\Http\Controllers\Api;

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

        return response()->json(['document' => $doc->toApi(), 'message' => 'Document uploaded.'], 201);
    }

    public function update(Request $request, EmployeeDocument $document)
    {
        $document->update($request->validate(['status' => ['required', Rule::in(['pending', 'verified', 'rejected'])]]));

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
