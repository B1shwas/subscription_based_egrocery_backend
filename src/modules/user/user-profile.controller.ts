import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserProfileService } from './user-profile.service';
import {
  CreateUserProfileDto,
  UpdateUserProfileDto,
} from './dtos/user-profile.dto';
import { GetUser } from 'src/common/decorators/user.decorator';
import { multerOptions } from 'src/common/configs/multer.config';
import {
  ApiCreateUserProfile,
  ApiGetUserProfile,
  ApiUpdateUserProfile,
  ApiUploadProfilePicture,
} from './swagger/user-profile.swagger';

@ApiBearerAuth()
@ApiTags('User Profile')
@Controller('user-profile')
export class UserProfileController {
  constructor(private readonly userProfileService: UserProfileService) {}

  @ApiCreateUserProfile()
  @Post()
  createProfile(
    @GetUser('id') userId: string,
    @Body() createUserProfileDto: CreateUserProfileDto,
  ) {
    return this.userProfileService.create(userId, createUserProfileDto);
  }

  @ApiGetUserProfile()
  @Get()
  getProfile(@GetUser('id') userId: string) {
    return this.userProfileService.findOne(userId);
  }

  @ApiUpdateUserProfile()
  @Patch()
  updateProfile(
    @GetUser('id') userId: string,
    @Body() updateUserProfileDto: UpdateUserProfileDto,
  ) {
    return this.userProfileService.update(userId, updateUserProfileDto);
  }

  @ApiUploadProfilePicture()
  @Post('upload-profile-picture')
  @UseInterceptors(FileInterceptor('file', multerOptions('profile-pictures')))
  uploadProfilePicture(
    @GetUser('id') userId: string,
    @UploadedFile() file: any,
  ) {
    const filePath = `/uploads/profile-pictures/${file.filename}`;
    return this.userProfileService.uploadProfilePicture(userId, filePath);
  }

  @Delete('profile-picture')
  removeProfilePicture(@GetUser('id') userId: string) {
    return this.userProfileService.removeProfilePicture(userId);
  }
}
