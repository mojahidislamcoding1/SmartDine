export const ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'admin',
  KITCHEN_STAFF: 'kitchen_staff',
  WAITER: 'waiter',
  CASHIER: 'cashier',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

export const STAFF_CREATABLE_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.KITCHEN_STAFF,
  ROLES.WAITER,
  ROLES.CASHIER,
]);

export const ROLE_LABELS = Object.freeze({
  [ROLES.OWNER]: 'Owner',
  [ROLES.ADMIN]: 'Admin',
  [ROLES.KITCHEN_STAFF]: 'Kitchen Staff',
  [ROLES.WAITER]: 'Waiter',
  [ROLES.CASHIER]: 'Cashier',
});
