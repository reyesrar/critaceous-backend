import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { createComment, deleteComment, getCommentsByMovie, getMyCommentForMovie } from '../controllers/comment.controller';

const router = Router();

router.get('/movie/:tmdbId', getCommentsByMovie);
router.get('/movie/:tmdbId/mine', authenticate, getMyCommentForMovie);
router.post('/', authenticate, createComment);
router.delete('/:id', authenticate, deleteComment);

export default router;