
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AdminService } from '../admin/admin.service';
import { JwtPayload } from './jwt-payload.interface';
import { JWT_REFRESH_SECRET } from 'src/config/const';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly adminService: AdminService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: JWT_REFRESH_SECRET,
        });
    }

    async validate(payload: JwtPayload) {
        return await this.adminService.findAdminByUsername(payload.username);
    }
}