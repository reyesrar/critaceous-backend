import { Response, Request } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Comment from '../models/Comment';
import Movie from '../models/Movie';
import User from '../models/User';
import { fetchMovieFromTMDB } from '../utils/tmdb';

const recalculateRatings = async (movieId: string): Promise<void> => {
  const comments = await Comment.find({ movie: movieId });
  const userC = comments.filter(c => !c.isCritic);
  const criticC = comments.filter(c => c.isCritic);
  const avg = (arr: typeof comments) =>
    arr.length ? Math.round((arr.reduce((s, c) => s + c.rating, 0) / arr.length) * 10) / 10 : 0;
  await Movie.findByIdAndUpdate(movieId, {
    userRating: avg(userC),
    criticRating: avg(criticC),
    globalRating: avg(comments),
  });
};

export const createComment = async (req: AuthRequest, res: Response): Promise<void> => {
  const { tmdbId, content, rating } = req.body;

  // Validate and round rating to 1 decimal
  const parsedRating = Math.round(Number(rating) * 10) / 10;
  if (parsedRating < 1 || parsedRating > 10) {
    res.status(400).json({ message: 'Rating must be between 1 and 10' }); return;
  }

  const user = await User.findById(req.user?.userId);
  if (!user) { res.status(404).json({ message: 'User not found' }); return; }
  const isCritic = user.role === 'critic';

  let movie = await Movie.findOne({ tmdbId });
  if (!movie) {
    const data = await fetchMovieFromTMDB(tmdbId);
    movie = await Movie.create({
      tmdbId: String(data.id),
      title: data.title,
      synopsis: data.overview,
      genres: data.genres.map((g: { name: string }) => g.name),
      releaseDate: data.release_date,
      actors: data.credits.cast.slice(0, 10).map((c: { name: string }) => c.name),
      directors: data.credits.crew
        .filter((c: { job: string }) => c.job === 'Director')
        .map((c: { name: string }) => c.name),
      poster: `https://image.tmdb.org/t/p/w500${data.poster_path}`,
      type: 'movie',
      popularity: data.popularity,
    });
  }

  // One comment per user per movie — update if exists
  const existing = await Comment.findOne({ user: req.user?.userId, movie: movie._id });
  let comment;
  if (existing) {
    existing.content = content;
    existing.rating = parsedRating;
    existing.isCritic = isCritic;
    await existing.save();
    comment = existing;
  } else {
    comment = await Comment.create({
      user: req.user?.userId,
      movie: movie._id,
      content,
      rating: parsedRating,
      isCritic,
    });
  }

  await recalculateRatings(String(movie._id));
  res.status(201).json(comment);
};

export const getCommentsByMovie = async (req: Request, res: Response): Promise<void> => {
  const movie = await Movie.findOne({ tmdbId: req.params.tmdbId });
  if (!movie) { res.json([]); return; }
  const comments = await Comment.find({ movie: movie._id })
    .populate('user', 'name role profilePicture _id');
  res.json(comments);
};

// Get current user's comment for a specific movie
export const getMyCommentForMovie = async (req: AuthRequest, res: Response): Promise<void> => {
  const movie = await Movie.findOne({ tmdbId: req.params.tmdbId });
  if (!movie) { res.json(null); return; }
  const comment = await Comment.findOne({ user: req.user?.userId, movie: movie._id });
  res.json(comment);
};

export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) { res.status(404).json({ message: 'Comment not found' }); return; }
  if (comment.user.toString() !== req.user?.userId && req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Forbidden' }); return;
  }
  await comment.deleteOne();
  await recalculateRatings(comment.movie.toString());
  res.json({ message: 'Comment deleted' });
};