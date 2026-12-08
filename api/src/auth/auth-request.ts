// The shape of req.user after JwtStrategy.validate() has run
export interface AuthRequest {
  user: { userId: number; role: string };
}