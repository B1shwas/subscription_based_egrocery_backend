import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import {
  ApiBadRequestError,
  ApiCreated,
  ApiInternalServerError,
  ApiNotFoundError,
  ApiOk,
  ApiUnauthorized,
  ApiForbidden,
} from 'src/documentation/swagger.helper';
import { CreateProductDto, UpdateProductDto } from '../dtos/product.dto';

export function ApiCreateProduct() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new product' }),
    ApiBody({ type: CreateProductDto }),
    ApiCreated('Product created successfully'),
    ApiBadRequestError('Invalid product data'),
    ApiNotFoundError('Category not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiGetAllProducts() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all products with optional filtering' }),
    ApiQuery({
      name: 'categoryId',
      required: false,
      description: 'Filter products by category ID',
      type: String,
    }),
    ApiQuery({
      name: 'isFeatured',
      required: false,
      description: 'Filter featured products',
      type: Boolean,
    }),
    ApiQuery({
      name: 'search',
      required: false,
      description: 'Search term for product name or description',
      type: String,
    }),
    ApiQuery({
      name: 'minPrice',
      required: false,
      description: 'Minimum price filter',
      type: Number,
    }),
    ApiQuery({
      name: 'maxPrice',
      required: false,
      description: 'Maximum price filter',
      type: Number,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Number of products to return',
      type: Number,
    }),
    ApiQuery({
      name: 'offset',
      required: false,
      description: 'Number of products to skip for pagination',
      type: Number,
    }),
    ApiOk('List of products retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiGetProduct() {
  return applyDecorators(
    ApiOperation({ summary: 'Get a product by ID' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the product',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiOk('Product retrieved successfully'),
    ApiNotFoundError('Product not found'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateProduct() {
  return applyDecorators(
    ApiOperation({ summary: 'Update a product' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the product to update',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiBody({ type: UpdateProductDto }),
    ApiOk('Product updated successfully'),
    ApiNotFoundError('Product not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiDeleteProduct() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete a product' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the product to delete',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiOk('Product deleted successfully'),
    ApiNotFoundError('Product not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiGetFeaturedProducts() {
  return applyDecorators(
    ApiOperation({ summary: 'Get featured products' }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Number of featured products to return',
      type: Number,
    }),
    ApiOk('Featured products retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiGetRelatedProducts() {
  return applyDecorators(
    ApiOperation({ summary: 'Get related products' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the product to find related products for',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Number of related products to return',
      type: Number,
    }),
    ApiOk('Related products retrieved successfully'),
    ApiNotFoundError('Product not found'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateProductStock() {
  return applyDecorators(
    ApiOperation({ summary: 'Update product stock quantity' }),
    ApiParam({
      name: 'id',
      description: 'The ID of the product',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          quantity: {
            type: 'number',
            description:
              'Quantity to add (positive) or subtract (negative) from stock',
            example: 10,
          },
        },
      },
    }),
    ApiOk('Product stock updated successfully'),
    ApiBadRequestError('Not enough stock'),
    ApiNotFoundError('Product not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}

export function ApiUploadProductImages() {
  return applyDecorators(
    ApiOperation({ summary: 'Upload product images' }),
    ApiConsumes('multipart/form-data'),
    ApiParam({
      name: 'id',
      description: 'The ID of the product',
      example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          files: {
            type: 'array',
            items: {
              type: 'string',
              format: 'binary',
            },
            description: 'Product image files (jpg, jpeg, png, gif)',
          },
          isThumbnail: {
            type: 'boolean',
            description: 'Whether the first image should be set as thumbnail',
          },
        },
      },
    }),
    ApiOk('Product images uploaded successfully'),
    ApiBadRequestError('No files uploaded or invalid files'),
    ApiNotFoundError('Product not found'),
    ApiUnauthorized(),
    ApiForbidden('Admin role required'),
    ApiInternalServerError(),
  );
}
