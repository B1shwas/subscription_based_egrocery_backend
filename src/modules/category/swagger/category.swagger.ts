import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation, ApiParam } from '@nestjs/swagger';
import {
  ApiBadRequestError,
  ApiConflict,
  ApiCreated,
  ApiInternalServerError,
  ApiNotFoundError,
  ApiOk,
  ApiUnauthorized,
  ApiForbidden,
} from 'src/documentation/swagger.helper';
import { CreateCategoryDto, UpdateCategoryDto } from '../dtos/category.dto';

export function ApiCreateCategory() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new category' }),
    ApiBody({ type: CreateCategoryDto }),
    ApiCreated('Category created successfully'),
    ApiBadRequestError('Invalid category data'),
    ApiConflict('Category with the same name already exists'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiGetAllCategories() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all categories' }),
    ApiOk('List of categories retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiGetCategory() {
  return applyDecorators(
    ApiOperation({ summary: 'Get a category by ID' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the category',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiOk('Category retrieved successfully'),
    ApiNotFoundError('Category not found'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateCategory() {
  return applyDecorators(
    ApiOperation({ summary: 'Update a category' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the category to update',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiBody({ type: UpdateCategoryDto }),
    ApiOk('Category updated successfully'),
    ApiNotFoundError('Category not found'),
    ApiConflict('Category with the same name already exists'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiDeleteCategory() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete a category' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the category to delete',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiOk('Category deleted successfully'),
    ApiNotFoundError('Category not found'),
    ApiConflict('Cannot delete category with associated products'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiGetSubcategories() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all subcategories of a category' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the parent category',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiOk('List of subcategories retrieved successfully'),
    ApiNotFoundError('Parent category not found'),
    ApiInternalServerError(),
  );
}

export function ApiGetRootCategories() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all root categories (without parent)' }),
    ApiOk('List of root categories retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiUploadCategoryImage() {
  return applyDecorators(
    ApiOperation({ summary: 'Upload category image' }),
    ApiConsumes('multipart/form-data'),
    ApiParam({
      name: 'id',
      description: 'The ID of the category',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            format: 'binary',
            description: 'Category image file (jpg, jpeg, png, gif)',
          },
        },
      },
    }),
    ApiOk('Category image uploaded successfully'),
    ApiBadRequestError('No file uploaded or invalid file'),
    ApiNotFoundError('Category not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiRemoveCategoryImage() {
  return applyDecorators(
    ApiOperation({ summary: 'Remove category image' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the category',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiOk('Category image removed successfully'),
    ApiNotFoundError('Category not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}
