import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../../lib/firebase-admin.ts';
import { db } from '../../db/index.ts';
import { adminUsers } from '../../db/schema.ts';
import { count, eq } from 'drizzle-orm';

export interface AdminRecord {
  id: number;
  uid: string | null;
  email: string;
  displayName: string;
  role: string;
  permissions: string[];
  isActive: boolean;
}

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  adminRecord?: AdminRecord;
}

export const requireFirebaseAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Autenticação necessária. Token em falta.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Token de autenticação inválido.' });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email) {
      return res.status(401).json({ error: 'A conta autenticada não possui endereço de e-mail.' });
    }
    req.firebaseUser = decoded;
    return next();
  } catch (err) {
    console.error('Firebase token verification failed:', err);
    return res.status(401).json({ error: 'Sessão expirada ou inválida. Inicie sessão novamente.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.firebaseUser || !req.firebaseUser.email) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }

  const normalizedEmail = req.firebaseUser.email.trim().toLowerCase();

  try {
    const existing = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, normalizedEmail))
      .limit(1);

    if (existing.length === 0) {
      return res.status(403).json({
        error: 'Acesso negado. Esta conta não está autorizada na administração.',
      });
    }

    const admin = existing[0];
    if (!admin.isActive) {
      return res.status(403).json({
        error: 'Conta administrativa desativada. Contacte o administrador principal.',
      });
    }

    // Bind Firebase UID and last login timestamp seamlessly
    await db
      .update(adminUsers)
      .set({
        uid: req.firebaseUser.uid,
        lastLoginAt: new Date(),
      })
      .where(eq(adminUsers.id, admin.id));

    req.adminRecord = {
      id: admin.id,
      uid: req.firebaseUser.uid,
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role,
      permissions: Array.isArray(admin.permissions) ? admin.permissions : [],
      isActive: admin.isActive,
    };

    return next();
  } catch (err) {
    console.error('Admin verification query failed:', err);
    return res.status(500).json({ error: 'Erro ao verificar permissões administrativas.' });
  }
};

export const requirePermission = (permission: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const admin = req.adminRecord;
    if (!admin) {
      return res.status(403).json({ error: 'Acesso administrativo requerido.' });
    }
    if (admin.role === 'super_admin' || admin.permissions.includes(permission)) {
      return next();
    }
    return res.status(403).json({
      error: `Sem permissão para esta operação (${permission}).`,
    });
  };
};

export const requireSuperAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const admin = req.adminRecord;
  if (!admin || admin.role !== 'super_admin') {
    return res.status(403).json({
      error: 'Operação reservada ao Administrador Principal.',
    });
  }
  return next();
};

export async function hasAnyAdminUser(): Promise<boolean> {
  const result = await db.select({ total: count() }).from(adminUsers);
  return Number(result[0]?.total ?? 0) > 0;
}
