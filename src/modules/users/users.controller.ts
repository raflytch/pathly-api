import { Body, Controller, Get, Patch, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginateUsersDto } from './dto/paginate-users.dto';
import { JwtPayload } from '../../common/types/user.types';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.findMe(user.sub);
  }

  @Patch('me')
  async updateMe(@CurrentUser() user: JwtPayload, @Body() dto: UpdateUserDto) {
    return this.usersService.updateMe(user.sub, {
      fullName: dto.fullName,
      university: dto.university,
      city: dto.city,
      currentPosition: dto.currentPosition,
      dreamPosition: dto.dreamPosition,
      skills: dto.skills,
      companyName: dto.companyName,
    });
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async getAllUsers(@Query() query: PaginateUsersDto) {
    return this.usersService.findAllPaginated(query.page, query.limit);
  }
}
