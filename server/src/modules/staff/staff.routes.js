import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { authorizeRoles } from '../../middleware/authorizeRoles.js';
import { requireTenantContext } from '../../middleware/tenantContext.js';
import { validateRequest } from '../../middleware/validate.js';
import { ROLES } from '../auth/roles.js';
import {
  addStaffMember,
  editStaffMember,
  getStaffList,
  removeStaffMember,
} from './staff.controller.js';
import {
  createStaffSchema,
  staffIdParamSchema,
  updateStaffSchema,
} from './staff.validation.js';

const router = Router();

router.use(authenticate, requireTenantContext, authorizeRoles(ROLES.OWNER, ROLES.ADMIN));

router.get('/', getStaffList);
router.post('/', validateRequest(createStaffSchema), addStaffMember);
router.patch('/:id', validateRequest(updateStaffSchema), editStaffMember);
router.delete('/:id', validateRequest(staffIdParamSchema), removeStaffMember);

export default router;
