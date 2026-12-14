<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Geofence;
use Illuminate\Http\Request;

class GeofenceController extends Controller
{
    public function index()
    {
        return response()->json(['geofences' => Geofence::orderBy('is_remote_exempt')->orderBy('id')->get()->map(fn ($g) => [
            ...$g->toApi(),
            'employees' => \App\Models\User::where('geofence_id', $g->id)->where('status', 'active')->count(),
        ])]);
    }

    private function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'address' => ['nullable', 'string', 'max:191'],
            'latitude' => ['required_unless:is_remote_exempt,true', 'nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['required_unless:is_remote_exempt,true', 'nullable', 'numeric', 'between:-180,180'],
            'radius_m' => ['required', 'integer', 'min:10', 'max:50000'],
            'grace_minutes' => ['required', 'integer', 'min:0', 'max:240'],
            'is_remote_exempt' => ['boolean'],
        ];
    }

    public function store(Request $request)
    {
        $g = Geofence::create($request->validate($this->rules()));

        return response()->json(['geofence' => $g->toApi(), 'message' => 'Geofence zone created.'], 201);
    }

    public function update(Request $request, Geofence $geofence)
    {
        $rules = $this->rules();
        // Allow partial updates (e.g. radius + grace from the policy panel).
        foreach ($rules as $k => $r) {
            array_unshift($rules[$k], 'sometimes');
        }
        $geofence->update($request->validate($rules));

        return response()->json(['geofence' => $geofence->toApi(), 'message' => 'Geofence policy saved.']);
    }

    public function destroy(Geofence $geofence)
    {
        $geofence->delete();

        return response()->json(['message' => 'Geofence zone deleted.']);
    }
}
