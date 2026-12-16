
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '../../users/schemas/user.schema.js';

export class AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest().user,
);
