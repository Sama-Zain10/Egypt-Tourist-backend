
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { User, UserRole } from '../../users/schemas/user.schema.js';
import { AuthUser } from '../decorators/current-user.decorator.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectModel(User.name)
    private readonly users: Model<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: {
    sub: string;
    email: string;
  }): Promise<AuthUser> {
    const user = await this.users
      .findById(payload.sub)
      .select('email role isActive')
      .lean();

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid or inactive account');
    }

    return {
      id: String(user._id),
      email: user.email,
      role: user.role ?? UserRole.USER,
    };
  }
}
