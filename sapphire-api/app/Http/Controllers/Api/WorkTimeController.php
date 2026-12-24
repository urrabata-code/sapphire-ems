<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Notifier;
use App\Models\CompanyProfile;
use App\Models\Geofence;
use App\Models\Shift;
use Illuminate\Http\Request;

/** Company working hours + late grace period (Super Admin). */
class WorkTimeController extends Controller
{
    private function payload(): array
    {
        $shift = Shift::orderBy('id')->first();
        $zone = Geofence::where('is_remote_exempt', false)->orderBy('id')->first();

        return [
            'shift_id' => $shift?->id,
            'start_time' => $shift ? substr($shift->start_time, 0, 5) : '12:00',
            'end_time' => $shift ? substr($shift->end_time, 0, 5) : '20:00',
            'grace_minutes' => $zone?->grace_minutes ?? 20,
        ];
    }

    public function show()
    {
        return response()->json($this->payload());
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'shift_id' => ['nullable', 'exists:shifts,id'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'different:start_time'],
            'grace_minutes' => ['required', 'integer', 'min:0', 'max:240'],
        ]);

        $shift = isset($data['shift_id']) ? Shift::find($data['shift_id']) : Shift::orderBy('id')->first();
        if (! $shift) {
            $shift = Shift::create(['name' => 'General Shift', 'start_time' => $data['start_time'], 'end_time' => $data['end_time']]);
        } else {
            $shift->update(['start_time' => $data['start_time'], 'end_time' => $data['end_time']]);
        }

        // Grace period applies to every zone.
        Geofence::query()->update(['grace_minutes' => $data['grace_minutes']]);
        CompanyProfile::current()->update(['standard_shift' => $data['start_time'].' – '.$data['end_time']]);

        $fmt = fn (string $t) => \Carbon\Carbon::createFromFormat('H:i', substr($t, 0, 5))->format('h:i A');
        $graceEnd = \Carbon\Carbon::createFromFormat('H:i', substr($data['start_time'], 0, 5))->addMinutes((int) $data['grace_minutes'])->format('h:i A');
        Notifier::send(Notifier::staff(), 'Working hours updated',
            "New hours: {$fmt($data['start_time'])} – {$fmt($data['end_time'])}. Check in by {$graceEnd} to be on time. Applies from your next check-in.",
            'attendance');

        return response()->json($this->payload() + ['message' => 'Working hours saved. They apply from the next check-in.']);
    }
}
