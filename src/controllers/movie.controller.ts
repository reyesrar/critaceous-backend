import { Request, Response } from 'express';
import { SortOrder } from 'mongoose';
import Movie from '../models/Movie';
import { fetchMovieFromTMDB, searchMoviesOnTMDB } from '../utils/tmdb';

export const searchMovies = async (req: Request, res: Response): Promise<void> => {
  const q = req.query['q'];
  if (!q || typeof q !== 'string') { res.status(400).json({ message: 'Query required' }); return; }
  // Results come directly from TMDB, not persisted
  const results = await searchMoviesOnTMDB(q);
  res.json(results);
};

export const getMovie = async (req: Request, res: Response): Promise<void> => {
  const { tmdbId } = req.params as { tmdbId: string };
  const local = await Movie.findOne({ tmdbId });

  // Return local copy if exists, otherwise fetch from TMDB without persisting
  if (local) { res.json(local); return; }

  const data = await fetchMovieFromTMDB(tmdbId);
  res.json({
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
};

export const getAllMovies = async (req: Request, res: Response): Promise<void> => {
  const { genre, sortBy = 'popularity_desc', minUserRating, minCriticRating } = req.query;
  const filter: Record<string, unknown> = {};
  if (genre) filter['genres'] = genre;
  if (minUserRating) filter['userRating'] = { $gte: Number(minUserRating) };
  if (minCriticRating) filter['criticRating'] = { $gte: Number(minCriticRating) };

  // Parse field and direction from sortBy (e.g. "popularity_desc")
  const parts = (sortBy as string).split('_');
  const field = parts[0];
  const direction: SortOrder = parts[1] === 'asc' ? 1 : -1;
  const sort: Record<string, SortOrder> = { [field]: direction };

  const movies = await Movie.find(filter).sort(sort);
  res.json(movies);
};