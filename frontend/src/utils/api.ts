import axios from 'axios';

const API_BASE = window.location.origin.includes('localhost') ? 'http://localhost:3345' : window.location.origin;

export const apiCall = async (
  endpoint: string, 
  method = 'GET', 
  body?: Record<string, unknown>
): Promise<unknown> => {
  try {
    const response = await axios({
      url: `${API_BASE}${endpoint}`,
      method,
      headers: { 'Content-Type': 'application/json' },
      data: body
    });
    return response.data;
  } catch (error) {
    throw new Error(`API Error: ${error}`);
  }
};
