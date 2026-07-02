import { Router } from 'express';
import multer from 'multer';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { deleteUser, getAllUsers, getMe, switchRole, updateMe, uploadProfilePicture } from '../controllers/user.controller';

const router = Router();
// Store file in memory for Cloudinary upload
const upload = multer({ storage: multer.memoryStorage() });

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.post('/me/picture', authenticate, upload.single('picture'), uploadProfilePicture);
router.patch('/me/role', authenticate, switchRole);
router.get('/', authenticate, authorize('admin'), getAllUsers);
router.delete('/:id', authenticate, authorize('admin'), deleteUser);

export default router;