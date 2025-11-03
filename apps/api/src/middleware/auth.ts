import { Context, Next } from 'hono';
import { HTTPException } from 'hono/http-exception';

export const authMiddleware = async (c: Context, next: Next) => {
  const apiKey = c.req.header('X-API-Key') || c.req.header('Authorization')?.replace('Bearer ', '');
  
  if (!apiKey) {
    throw new HTTPException(401, { message: 'API key is required' });
  }
  
  if (apiKey !== process.env.API_KEY) {
    throw new HTTPException(403, { message: 'Invalid API key' });
  }
  
  await next();
};
