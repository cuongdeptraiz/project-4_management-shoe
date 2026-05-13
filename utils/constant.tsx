import { NextResponse } from 'next/server';

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
}


export function successResponse<T>(data: T, status: number = 200) {
    return NextResponse.json(
        {
            success: true,
            data,
        } as ApiResponse<T>,
        { status },
    );
}


export function errorResponse(error: string, status: number = 400) {
    return NextResponse.json(
        {
            success: false,
            error,
        } as ApiResponse,
        { status },
    );
}


export const ErrorResponses = {
    unauthorized: () => errorResponse('Unauthorized - Token không hợp lệ hoặc đã hết hạn', 401),
    forbidden: () => errorResponse('Forbidden - Bạn không có quyền truy cập', 403),
    notFound: (resource: string = 'Resource') => errorResponse(`${resource} không tìm thấy`, 404),
    badRequest: (message: string) => errorResponse(message, 400),
    internalError: () => errorResponse('Lỗi server nội bộ', 500),
    validationError: (message: string) => errorResponse(`Validation error: ${message}`, 400),
};
