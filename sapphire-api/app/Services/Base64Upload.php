<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Files arrive from the desktop app as base64 JSON so the Rust client can keep
 * one authenticated JSON channel. Everything is size / type checked here.
 */
class Base64Upload
{
    public const DOC_MIMES = [
        'application/pdf' => 'pdf',
        'image/png' => 'png',
        'image/jpeg' => 'jpg',
        'image/webp' => 'webp',
        'application/msword' => 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
    ];

    public const IMAGE_MIMES = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'];

    /**
     * @return array{path:string,name:string,mime:string,size:int}
     */
    public static function store(array $file, string $disk, string $dir, array $allowed, int $maxBytes, string $field = 'file'): array
    {
        $data = (string) ($file['data'] ?? '');
        if (str_contains($data, ',')) {
            $data = substr($data, strpos($data, ',') + 1);
        }
        $binary = base64_decode($data, true);
        if ($binary === false || $binary === '') {
            throw ValidationException::withMessages([$field => 'The uploaded file could not be read.']);
        }
        if (strlen($binary) > $maxBytes) {
            throw ValidationException::withMessages([$field => 'The file must not be larger than '.round($maxBytes / 1048576).' MB.']);
        }

        $mime = (new \finfo(FILEINFO_MIME_TYPE))->buffer($binary) ?: 'application/octet-stream';
        if (! isset($allowed[$mime])) {
            throw ValidationException::withMessages([$field => 'This file type is not allowed.']);
        }

        $path = trim($dir, '/').'/'.Str::uuid().'.'.$allowed[$mime];
        Storage::disk($disk)->put($path, $binary);

        $name = Str::limit(preg_replace('/[^\w.\- ]+/u', '_', (string) ($file['name'] ?? 'file')), 120, '');

        return ['path' => $path, 'name' => $name ?: 'file', 'mime' => $mime, 'size' => strlen($binary)];
    }
}
