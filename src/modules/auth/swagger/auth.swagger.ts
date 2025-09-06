import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  ApiInternalServerError,
  ApiOk,
  ApiUnauthorized,
  ApiNotFoundError,
} from 'src/documentation/swagger.helper';

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: 'Login user and return JWT access token' }),
    ApiOk('Login successful'),
    ApiUnauthorized('Invalid credentials'),
    ApiInternalServerError('Failed to generate JWT token'),
  );
}

export function ApiGetCurrentUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Get current authenticated user information' }),
    ApiOk('User information retrieved successfully'),
    ApiUnauthorized('Invalid or missing token'),
    ApiNotFoundError('User not found'),
  );
}
