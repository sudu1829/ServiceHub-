import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export interface Provider {
  id: number;
  name: string;
  rating: number;
  reviews: number;
  category: string;
  image: string;
  distance: string;
}

export const getNearbyProviders = async (latitude?: number, longitude?: number): Promise<Provider[]> => {
  try {
    const response = await axios.get(`${API_URL}/providers/nearby`, {
      params: {
        latitude,
        longitude,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching nearby providers:', error);
    throw error;
  }
};

export const getTopRatedProviders = async (): Promise<Provider[]> => {
  try {
    const response = await axios.get(`${API_URL}/providers/top-rated`);
    return response.data;
  } catch (error) {
    console.error('Error fetching top rated providers:', error);
    throw error;
  }
};
