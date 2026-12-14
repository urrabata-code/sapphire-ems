<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeaveRequest extends Model
{
    protected $fillable = [
        'user_id', 'leave_type_id', 'duration_type', 'start_date', 'end_date', 'days', 'reason',
        'backup_user_id', 'emergency_contact', 'document_path', 'document_name', 'policy_check', 'approver_role', 'approver_id',
        'status', 'decided_by', 'decided_at', 'decision_note',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'days' => 'float',
            'decided_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function leaveType(): BelongsTo { return $this->belongsTo(LeaveType::class); }
    public function backup(): BelongsTo { return $this->belongsTo(User::class, 'backup_user_id'); }
    public function decider(): BelongsTo { return $this->belongsTo(User::class, 'decided_by'); }
    public function approverUser(): BelongsTo { return $this->belongsTo(User::class, 'approver_id'); }

    public const APPROVER_LABELS = ['team_lead' => 'Team Lead', 'hr' => 'HR Manager', 'superadmin' => 'Super Admin'];

    public function approverLabel(): string
    {
        if ($this->decider) {
            return $this->decider->name;
        }
        if ($this->approverUser) {
            return $this->approverUser->name.' (Team Lead)';
        }

        return self::APPROVER_LABELS[$this->approver_role ?? 'hr'] ?? 'HR Manager';
    }

    /** Can $viewer approve / decline this request? */
    public function canBeDecidedBy(User $viewer): bool
    {
        if ($this->status !== 'pending' || (int) $this->user_id === (int) $viewer->id) {
            return false;
        }
        if ($viewer->isSuperAdmin()) {
            return true;
        }
        if ($this->approver_id) {
            return (int) $this->approver_id === (int) $viewer->id;
        }

        return $viewer->isHrManager() && ($this->approver_role ?? 'hr') === 'hr';
    }

    public function toApi(?User $viewer = null): array
    {
        $this->loadMissing(['user.manager', 'leaveType', 'backup', 'decider', 'approverUser']);

        return [
            'id' => $this->id,
            'user' => $this->user?->toCard(),
            'leave_type' => ['id' => $this->leave_type_id, 'name' => $this->leaveType?->name, 'code' => $this->leaveType?->code],
            'duration_type' => $this->duration_type,
            'start_date' => $this->start_date->toDateString(),
            'end_date' => $this->end_date->toDateString(),
            'days' => $this->days,
            'reason' => $this->reason,
            'backup' => $this->backup?->toCard(),
            'emergency_contact' => $this->emergency_contact,
            'has_document' => (bool) $this->document_path,
            'document_name' => $this->document_name,
            'policy_check' => $this->policy_check,
            'status' => $this->status,
            'approver' => $this->decider?->toCard() ?? $this->approverUser?->toCard(),
            'approver_role' => $this->approver_role ?? 'hr',
            'approver_label' => $this->approverLabel(),
            'can_decide' => $viewer ? $this->canBeDecidedBy($viewer) : false,
            'decided_at' => $this->decided_at?->toIso8601String(),
            'decision_note' => $this->decision_note,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
