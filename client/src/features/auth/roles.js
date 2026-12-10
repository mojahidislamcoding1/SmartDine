export const ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'admin',
  KITCHEN_STAFF: 'kitchen_staff',
  WAITER: 'waiter',
  CASHIER: 'cashier',
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.OWNER]: 'Owner',
  [ROLES.ADMIN]: 'Admin',
  [ROLES.KITCHEN_STAFF]: 'Kitchen Staff',
  [ROLES.WAITER]: 'Waiter',
  [ROLES.CASHIER]: 'Cashier',
});
