import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

/**
 * POST /api/upload
 * Upload multiple images (ADMIN only)
 * Returns array of image URLs
 */
export async function POST(request: NextRequest) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const formData = await request.formData();
        const files = formData.getAll('files') as File[];

        if (!files || files.length === 0) {
            return ErrorResponses.validationError('Không có file nào được upload');
        }

        // Validate files
        for (const file of files) {
            if (!ALLOWED_TYPES.includes(file.type)) {
                return ErrorResponses.validationError(
                    `File ${file.name} không đúng định dạng. Chỉ chấp nhận: JPEG, PNG, WebP`,
                );
            }

            if (file.size > MAX_FILE_SIZE) {
                return ErrorResponses.validationError(`File ${file.name} quá lớn. Tối đa 5MB`);
            }
        }

        // Ensure upload directory exists
        try {
            await mkdir(UPLOAD_DIR, { recursive: true });
        } catch (error) {
            // Directory already exists, ignore error
        }

        // Process and save files
        const uploadedUrls: string[] = [];

        for (const file of files) {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            // Generate unique filename
            const ext = file.name.split('.').pop();
            const filename = `${randomUUID()}.${ext}`;
            const filepath = join(UPLOAD_DIR, filename);

            // Write file to disk
            await writeFile(filepath, buffer);

            // Generate URL
            const url = `/uploads/${filename}`;
            uploadedUrls.push(url);
        }

        return successResponse(
            {
                files: uploadedUrls,
                count: uploadedUrls.length,
            },
            201,
        );
    } catch (error) {
        console.error('Upload error:', error);
        return ErrorResponses.internalError();
    }
}
