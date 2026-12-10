import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { authorizeRoles } from '../../middleware/authorizeRoles.js';
import { requireTenantContext } from '../../middleware/tenantContext.js';
import { validateRequest } from '../../middleware/validate.js';
import { ROLES } from '../auth/roles.js';
import { getCurrent, updateCurrent } from './restaurant.controller.js';
import { updateCurrentRestaurantSchema } from './restaurant.validation.js';

const router = Router();

router.use(authenticate, requireTenantContext);

router.get('/current', getCurrent);
router.patch(
  '/current',
  authorizeRoles(ROLES.OWNER, ROLES.ADMIN),
  validateRequest(updateCurrentRestaurantSchema),
  updateCurrent
);

export default router;
