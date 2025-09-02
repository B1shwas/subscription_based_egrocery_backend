import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import {
  ApiBadRequestError,
  ApiCreated,
  ApiForbidden,
  ApiInternalServerError,
  ApiNotFoundError,
  ApiOk,
} from 'src/documentation/swagger.helper';

// Subscription Plan Swagger
export function ApiCreateSubscriptionPlan() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new subscription plan' }),
    ApiCreated('Subscription plan created successfully'),
    ApiBadRequestError('Invalid subscription plan data'),
    ApiForbidden('Only admins can create subscription plans'),
    ApiInternalServerError(),
  );
}

export function ApiGetAllSubscriptionPlans() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all subscription plans' }),
    ApiQuery({
      name: 'planType',
      required: false,
      description: 'Filter by plan type',
    }),
    ApiQuery({
      name: 'frequency',
      required: false,
      description: 'Filter by frequency',
    }),
    ApiQuery({
      name: 'isActive',
      required: false,
      description: 'Filter by active status',
    }),
    ApiOk('Subscription plans retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiGetSubscriptionPlanById() {
  return applyDecorators(
    ApiOperation({ summary: 'Get subscription plan by ID' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription Plan ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription plan retrieved successfully'),
    ApiNotFoundError('Subscription plan not found'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateSubscriptionPlan() {
  return applyDecorators(
    ApiOperation({ summary: 'Update subscription plan' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription Plan ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription plan updated successfully'),
    ApiBadRequestError('Invalid subscription plan data'),
    ApiForbidden('Only admins can update subscription plans'),
    ApiNotFoundError('Subscription plan not found'),
    ApiInternalServerError(),
  );
}

export function ApiDeleteSubscriptionPlan() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete subscription plan' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription Plan ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription plan deleted successfully'),
    ApiForbidden('Only admins can delete subscription plans'),
    ApiNotFoundError('Subscription plan not found'),
    ApiInternalServerError(),
  );
}

// User Subscription Swagger
export function ApiSubscribeToPlan() {
  return applyDecorators(
    ApiOperation({ summary: 'Subscribe to a plan' }),
    ApiCreated('Subscription created successfully'),
    ApiBadRequestError('Invalid subscription data or plan not available'),
    ApiNotFoundError('Subscription plan not found'),
    ApiInternalServerError(),
  );
}

export function ApiGetMySubscriptions() {
  return applyDecorators(
    ApiOperation({ summary: 'Get user subscriptions' }),
    ApiQuery({
      name: 'status',
      required: false,
      description: 'Filter by subscription status',
    }),
    ApiOk('Subscriptions retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiGetSubscriptionById() {
  return applyDecorators(
    ApiOperation({ summary: 'Get subscription by ID' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription retrieved successfully'),
    ApiForbidden('Access denied to this subscription'),
    ApiNotFoundError('Subscription not found'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateSubscription() {
  return applyDecorators(
    ApiOperation({ summary: 'Update subscription' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription updated successfully'),
    ApiBadRequestError('Invalid subscription data'),
    ApiForbidden('Access denied to this subscription'),
    ApiNotFoundError('Subscription not found'),
    ApiInternalServerError(),
  );
}

export function ApiCancelSubscription() {
  return applyDecorators(
    ApiOperation({ summary: 'Cancel subscription' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription cancelled successfully'),
    ApiForbidden('Access denied to this subscription'),
    ApiNotFoundError('Subscription not found'),
    ApiInternalServerError(),
  );
}

export function ApiPauseSubscription() {
  return applyDecorators(
    ApiOperation({ summary: 'Pause subscription' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription paused successfully'),
    ApiForbidden('Access denied to this subscription'),
    ApiNotFoundError('Subscription not found'),
    ApiInternalServerError(),
  );
}

export function ApiResumeSubscription() {
  return applyDecorators(
    ApiOperation({ summary: 'Resume subscription' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Subscription ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiOk('Subscription resumed successfully'),
    ApiForbidden('Access denied to this subscription'),
    ApiNotFoundError('Subscription not found'),
    ApiInternalServerError(),
  );
}
