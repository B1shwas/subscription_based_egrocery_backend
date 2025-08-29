import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import {
  ApiBadRequestError,
  ApiCreated,
  ApiInternalServerError,
  ApiNotFoundError,
  ApiOk,
  ApiUnauthorized,
} from 'src/documentation/swagger.helper';
import {
  CreateUserProfileDto,
  UpdateUserProfileDto,
} from '../dtos/user-profile.dto';

export function ApiCreateUserProfile() {
  return applyDecorators(
    ApiOperation({ summary: 'Create user profile' }),
    ApiBody({ type: CreateUserProfileDto }),
    ApiCreated('User profile created successfully'),
    ApiNotFoundError('User not found'),
    ApiUnauthorized(),
    ApiInternalServerError(),
  );
}

export function ApiGetUserProfile() {
  return applyDecorators(
    ApiOperation({ summary: 'Get current user profile' }),
    ApiOk('User profile retrieved successfully'),
    ApiNotFoundError('User profile not found'),
    ApiUnauthorized(),
    ApiInternalServerError(),
  );
}

export function ApiUpdateUserProfile() {
  return applyDecorators(
    ApiOperation({ summary: 'Update user profile' }),
    ApiBody({ type: UpdateUserProfileDto }),
    ApiOk('User profile updated successfully'),
    ApiNotFoundError('User profile not found'),
    ApiUnauthorized(),
    ApiInternalServerError(),
  );
}

export function ApiUploadProfilePicture() {
  return applyDecorators(
    ApiOperation({ summary: 'Upload user profile picture' }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            format: 'binary',
            description: 'Profile image file (jpg, jpeg, png, gif)',
          },
        },
      },
    }),
    ApiOk('Profile picture uploaded successfully'),
    ApiBadRequestError('Unsupported file type or invalid file'),
    ApiNotFoundError('User not found'),
    ApiUnauthorized(),
    ApiInternalServerError(),
  );
}

export function ApiRemoveProfilePicture() {
  return applyDecorators(
    ApiOperation({ summary: 'Remove user profile picture' }),
    ApiOk('Profile picture removed successfully'),
    ApiNotFoundError('User not found'),
    ApiUnauthorized(),
    ApiInternalServerError(),
  );
}
