<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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

        return response()->json(['asset' => $asset->toApi(), 'message' => 'Asset assigned.'], 201);
    }

    public function update(Request $request, Asset $asset)
    {
        $asset->update($request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'status' => ['sometimes', Rule::in(['assigned', 'returned', 'repair'])],
        ]));

        return response()->json(['asset' => $asset->toApi(), 'message' => 'Asset updated.']);
    }

    public function destroy(Asset $asset)
    {
        $asset->delete();

        return response()->json(['message' => 'Asset removed.']);
    }
}
