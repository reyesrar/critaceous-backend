import { Router, type RequestHandler } from 'express';
import multer from 'multer';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  deleteMe, deleteUser, getAllUsers, getMe, getPublicProfile,
  switchRole, updateMe, uploadProfilePicture
} from '../controllers/user.controller';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });
const getPublicProfileHandler: RequestHandler = getPublicProfile;

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.delete('/me', authenticate, deleteMe);
router.post('/me/picture', authenticate, upload.single('picture'), uploadProfilePicture);
router.patch('/me/role', authenticate, switchRole);
router.get('/:id/public', getPublicProfileHandler);
router.get('/', authenticate, authorize('admin'), getAllUsers);
router.delete('/:id', authenticate, authorize('admin'), deleteUser);

export default router;