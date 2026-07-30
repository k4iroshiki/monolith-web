// =============================================================================
// KairoshiPortfolio — Custom Exceptions
// =============================================================================

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

export class ResourceNotFoundException extends NotFoundException {
  constructor(resource: string, identifier?: string | number) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;
    super(message);
  }
}

export class ResourceAlreadyExistsException extends ConflictException {
  constructor(resource: string, field?: string) {
    const message = field
      ? `${resource} with this ${field} already exists`
      : `${resource} already exists`;
    super(message);
  }
}

export class InvalidCredentialsException extends UnauthorizedException {
  constructor() {
    super('Invalid email or password');
  }
}

export class TokenExpiredException extends UnauthorizedException {
  constructor() {
    super('Token has expired');
  }
}

export class InsufficientPermissionsException extends ForbiddenException {
  constructor(action?: string) {
    const message = action
      ? `You do not have permission to ${action}`
      : 'Insufficient permissions';
    super(message);
  }
}

export class ValidationException extends BadRequestException {
  constructor(errors: Record<string, string[]> | string) {
    super({
      message: 'Validation failed',
      errors,
    });
  }
}
