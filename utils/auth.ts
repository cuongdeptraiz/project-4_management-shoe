import { NextRequest } from 'next/server';
import * as bcrypt from 'bcryptjs';
import { extractTokenFromHeader, verifyToken, JwtPayload } from './jwt';
import { prisma } from './prisma';

// Hash password sử dụng bcrypt
export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

// So sánh password với hash
export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

// Lấy user hiện tại từ request (dùng trong API routes)
export async function getCurrentUser(request: NextRequest) {
    const authorization = request.headers.get('authorization');
    const token = extractTokenFromHeader(authorization || '');

    if (!token) {
        return null;
    }

    const payload = verifyToken(token);
    if (!payload) {
        return null;
    }

    // Lấy thông tin user từ database
    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    return user;
}

export function isAdmin(user: { role: string } | null): boolean {
    return user?.role === 'ADMIN';
}

export async function requireAuth(request: NextRequest) {
    const user = await getCurrentUser(request);
    return user;
}

export async function requireAdmin(request: NextRequest) {
    const user = await getCurrentUser(request);
    if (!user || !isAdmin(user)) {
        return null;
    }
    return user;
}
