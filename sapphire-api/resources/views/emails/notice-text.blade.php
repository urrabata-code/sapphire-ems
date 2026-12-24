Hello {{ $recipient->name }},

{{ $m['heading'] }}
@if (! empty($m['intro']))
{{ $m['intro'] }}
@endif

@foreach ($m['rows'] ?? [] as [$label, $value])
{{ $label }}: {{ $value }}
@endforeach
@if (! empty($m['note']))

{{ $m['note_label'] ?? 'Note' }}: {{ $m['note'] }}
@endif
@if (! empty($m['outro']))

{{ $m['outro'] }}
@endif

Sapphire Technologies · HR & Employee Management
