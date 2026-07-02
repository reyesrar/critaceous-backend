import axios from 'axios';

const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

// Fetch movie details from TMDB by id
export const fetchMovieFromTMDB = async (tmdbId: string) => {
  const { data } = await axios.get(`${BASE_URL}/movie/${tmdbId}`, {
    params: { api_key: API_KEY, append_to_response: 'credits' },
  });
  return data;
};

// Search movies on TMDB
export const searchMoviesOnTMDB = async (query: string) => {
  const { data } = await axios.get(`${BASE_URL}/search/movie`, {
    params: { api_key: API_KEY, query },
  });
  return data.results;
};