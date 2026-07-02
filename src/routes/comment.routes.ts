import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { createComment, deleteComment, getCommentsByMovie } from '../controllers/comment.controller';

const router = Router();

router.get('/movie/:tmdbId', getCommentsByMovie);
router.post('/', authenticate, createComment);
router.delete('/:id', authenticate, deleteComment);

export default router;