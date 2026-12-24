<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Notifier;
use App\Models\Asset;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AssetController extends Controller
{
    public function store(Request $request, User $employee)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'asset_tag' => ['required', 'string', 'max:60', 'unique:assets,asset_tag'],
            'status' => ['nullable', Rule::in(['assigned', 'returned', 'repair'])],
        ]);
        $asset = $employee->assets()->create($data + ['status' => 'assigned', 'assigned_on' => now()->toDateString()]);
        Notifier::send($employee, 'Company asset assigned to you', "{$asset->name} (tag {$asset->asset_tag}) is now registered to you.", 'profile');

        return response()->json(['asset' => $asset->toApi(), 'message' => 'Asset assigned.'], 201);
    }

    public function update(Request $request, Asset $asset)
    {
        $old = $asset->status;
        $asset->update($request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'status' => ['sometimes', Rule::in(['assigned', 'returned', 'repair'])],
        ]));

        if ($asset->status !== $old && $asset->user) {
            $msg = ['returned' => 'has been marked as returned. Thank you!', 'repair' => 'has been sent for repair.', 'assigned' => 'is assigned to you again.'][$asset->status];
            Notifier::send($asset->user, 'Company asset updated', "{$asset->name} (tag {$asset->asset_tag}) {$msg}", 'profile');
        }

        return response()->json(['asset' => $asset->toApi(), 'message' => 'Asset updated.']);
    }

    public function destroy(Asset $asset)
    {
        $asset->delete();

        return response()->json(['message' => 'Asset removed.']);
    }
}
