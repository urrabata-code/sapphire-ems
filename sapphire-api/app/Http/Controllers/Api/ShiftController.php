<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Shift;
use Illuminate\Http\Request;

class ShiftController extends Controller
{
    private array $rules = [
        'name' => ['required', 'string', 'max:60'],
        'start_time' => ['required', 'date_format:H:i'],
        'end_time' => ['required', 'date_format:H:i'],
    ];

    public function index()
    {
        return response()->json(['shifts' => Shift::orderBy('id')->get()->map->toApi()]);
    }

    public function store(Request $request)
    {
        $s = Shift::create($request->validate($this->rules));

        return response()->json(['shift' => $s->toApi(), 'message' => 'Shift added.'], 201);
    }

    public function update(Request $request, Shift $shift)
    {
        $shift->update($request->validate($this->rules));

        return response()->json(['shift' => $shift->toApi(), 'message' => 'Shift saved.']);
    }

    public function destroy(Shift $shift)
    {
        $shift->delete();

        return response()->json(['message' => 'Shift deleted.']);
    }
}
