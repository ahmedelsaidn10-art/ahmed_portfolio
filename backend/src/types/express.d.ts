declare global {
  namespace Express {
    interface Request {
      adminId?: string;
      validatedQuery?: unknown;
    }
  }
}

export {};
