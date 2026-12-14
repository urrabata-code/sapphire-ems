<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DepartmentController extends Controller
{
    public function index()
    {
        return response()->json(['departments' => Department::withCount('users')->orderBy('name')->get()]);
    }

    public function store(Request $request)
    {
        $d = Department::create($request->validate([
            'name' => ['required', 'string', 'max:120', 'unique:departments,name'],
            'code' => ['nullable', 'string', 'max:20'],
        ]));

        return response()->json(['department' => $d, 'message' => 'Department added.'], 201);
    }

    public function update(Request $request, Department $department)
    {
        $department->update($request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('departments', 'name')->ignore($department->id)],
            'code' => ['nullable', 'string', 'max:20'],
        ]));

        return response()->json(['department' => $department, 'message' => 'Department saved.']);
    }

    public function destroy(Department $department)
    {
        $department->delete();

        return response()->json(['message' => 'Department deleted.']);
    }
}
