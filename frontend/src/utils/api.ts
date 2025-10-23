const API_BASE = 'http://localhost:3001/api';

export const apiCall = async (
  endpoint: string, 
  method = 'GET', 
  body?: Record<string, unknown>
): Promise<unknown> => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    return await response.json();
  } catch (error) {
    throw new Error(`API Error: ${error}`);
  }
};
