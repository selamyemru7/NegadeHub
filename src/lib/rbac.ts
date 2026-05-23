import { UserRole } from '../types';

export const ROLE_HOME_PATH: Record<UserRole, string> = {
  [UserRole.RETAILER]: '/retailer',
  [UserRole.SUPPLIER]: '/supplier',
  [UserRole.DELIVERY_AGENT]: '/delivery',
  [UserRole.ADMIN]: '/admin',
};

export const SHARED_AUTHORIZED_ROLES: UserRole[] = [
  UserRole.RETAILER,
  UserRole.SUPPLIER,
  UserRole.DELIVERY_AGENT,
  UserRole.ADMIN,
];

export const getRoleHomePath = (role: UserRole): string => ROLE_HOME_PATH[role] || '/login';

export const hasRequiredRole = (role: UserRole, requiredRoles?: UserRole[]): boolean => {
  if (!requiredRoles || requiredRoles.length === 0) return true;
  return requiredRoles.includes(role);
};
