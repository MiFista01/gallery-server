import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

/**
 * Validation utility service for common business logic checks
 * 
 * Provides reusable validation methods to avoid code duplication
 * across services and controllers.
 * 
 * @example
 * // In service:
 * this.businessValidationService.assertExists(bank, 'Bank not found');
 * this.businessValidationService.assertOwnership(trading, userId, 'You are not the owner');
 * this.businessValidationService.assertStatus(trading, 'active', 'Cannot update inactive trading');
 */
@Injectable()
export class BusinessValidationService {
  /**
   * Asserts that entity exists, throws NotFoundException if not
   */
  assertExists<T>(
    entity: T | null | undefined,
    message: string = 'Resource not found'
  ): asserts entity is T {
    if (!entity) {
      throw new NotFoundException(message);
    }
  }

  /**
  * Asserts that two values are equal
  */
  assertEqual<T>(
    value1: T,
    value2: T,
    message: string = 'Values are not equal'
  ): asserts value1 is T {
    if (value1 !== value2) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Asserts that entity has specific key with specific value
   * Supports multiple comparison operators and custom predicates
   * 
   * @example
   * // Simple equality (default)
   * this.assertObjKey(trading, { key: 'userId', value: userId });
   * 
   * @example
   * // With operator
   * this.assertObjKey(item, { key: 'quantity', value: 2, operator: '>=' });
   * 
   * @example
   * // With custom predicate
   * this.assertObjKey(trading, { 
   *   key: 'status', 
   *   predicate: (val) => val === 'active' || val === 'pending' 
   * });
   * 
   * @example
   * // In array
   * this.assertObjKey(trading, { key: 'status', value: ['active', 'pending'], operator: 'in' });
   */
  assertObjKey<T>(
    entity: T,
    options: {
      key: keyof T;
      value?: any;
      operator?: '===' | '!==' | '>' | '<' | '>=' | '<=' | 'in' | 'notIn';
      predicate?: (value: any) => boolean;
    },
    message: string = 'Invalid data'
  ): asserts entity is T {
    const entityValue = entity[options.key];

    if (options.predicate) {
      if (!options.predicate(entityValue)) {
        throw new BadRequestException(message);
      }
      return;
    }

    if (options.operator && options.value === undefined) {
      throw new Error('Value is required when using operator');
    }

    const expectedValue = options.value;
    const operator = options.operator || '===';

    let isValid = false;

    switch (operator) {
      case '===':
        isValid = entityValue === expectedValue;
        break;
      case '!==':
        isValid = entityValue !== expectedValue;
        break;
      case '>':
      case '<':
      case '>=':
      case '<=':
        if (typeof entityValue !== 'number' || typeof expectedValue !== 'number') {
          throw new Error(`Comparison operators (${operator}) can only be used with numbers`);
        }
        isValid = this.compareNumbers(entityValue, expectedValue, operator);
        break;
      case 'in':
        if (!Array.isArray(expectedValue)) {
          throw new Error('Operator "in" requires array as value');
        }
        isValid = expectedValue.includes(entityValue);
        break;
      case 'notIn':
        if (!Array.isArray(expectedValue)) {
          throw new Error('Operator "notIn" requires array as value');
        }
        isValid = !expectedValue.includes(entityValue);
        break;
    }

    if (!isValid) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Helper method for number comparison
   */
  private compareNumbers(
    a: number,
    b: number,
    operator: '>' | '<' | '>=' | '<='
  ): boolean {
    switch (operator) {
      case '>':
        return a > b;
      case '<':
        return a < b;
      case '>=':
        return a >= b;
      case '<=':
        return a <= b;
    }
  }

  /**
   * Asserts that array has no duplicates
   */
  assertNoDuplicates<T>(
    array: T[],
    message: string = 'Duplicate items found'
  ): asserts array is T[] {
    const unique = new Set(array);
    if (unique.size !== array.length) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Asserts that array is not empty
   */
  assertNotEmpty<T>(
    array: T[] | null | undefined,
    message: string = 'Array cannot be empty'
  ): asserts array is T[] {
    if (!array || array.length === 0) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Asserts that value is greater than or equal to minimum
   */
  assertMin(
    value: number,
    min: number,
    message?: string
  ): asserts value is number {
    if (value < min) {
      throw new BadRequestException(
        message || `Value must be at least ${min}, but got ${value}`
      );
    }
  }

  /**
   * Asserts that array contains no items from another array
   * 
   * Checks if there are any common items between two arrays. Throws BadRequestException
   * if intersection is found. Useful for validating that new items don't already exist.
   * 
   * @template T - Type of array items
   * @param array1 - First array to check for intersection
   * @param array2 - Second array to check for intersection
   * @param message - Custom error message (default: 'Items already exist')
   * @param key - Optional key to compare objects by specific property
   * 
   * @throws {BadRequestException} When arrays have at least one common item
   * 
   * @example
   * // Simple comparison
   * this.assertNoIntersection([1, 2], [2, 3], 'Items already exist');
   * // Throws: BadRequestException - 2 is in both arrays
   * 
   * @example
   * // Object comparison by key
   * this.assertNoIntersection(newItems, existingItems, 'Items exist', 'id');
   */
  assertNoIntersection<T>(
    array1: T[],
    array2: T[],
    message: string = 'Items already exist',
    key?: keyof T
  ): asserts array1 is T[] {
    const hasIntersection = array1.some(item => {
      if (key) {
        const itemValue = item[key];
        return array2.some(item2 => item2[key] === itemValue);
      }
      return array2.includes(item);
    });
    if (hasIntersection) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Asserts that array contains all required items
   * 
   * Validates that target array contains every item from required items array.
   * Useful for checking that user has all necessary items before operation.
   * 
   * @template T - Type of array items
   * @param array - Target array to check (e.g., user's items)
   * @param requiredItems - Array of items that must all be present
   * @param message - Custom error message (default: 'Not all required items are present')
   * @param key - Optional key to compare objects by specific property
   * 
   * @throws {BadRequestException} When target array doesn't contain all required items
   * 
   * @example
   * // Simple comparison
   * this.assertContainsAll([1, 2, 3], [2, 3]); // OK
   * this.assertContainsAll([1, 2], [2, 3, 4]); // Throws - missing 3 and 4
   * 
   * @example
   * // Object comparison by key
   * this.assertContainsAll(userItems, requiredItems, 'Missing items', 'catalogItemId');
   */
  assertContainsAll<T>(
    array: T[],
    requiredItems: T[],
    message: string = 'Not all required items are present',
    key?: keyof T
  ): asserts array is T[] {
    const allFound = requiredItems.every(item => {
      if (key) {
        const itemValue = item[key];
        return array.some(item2 => item2[key] === itemValue);
      }
      return array.includes(item);
    });
    if (!allFound) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Asserts that array contains exactly one of the required items
   * 
   * Validates that target array contains exactly one item from required items array.
   * Useful for "for_any" type validations where exactly one option must be selected.
   * 
   * @template T - Type of array items
   * @param array - Target array to check (e.g., user's selected items)
   * @param requiredItems - Array of acceptable items
   * @param message - Custom error message (default: 'Must provide exactly one required item')
   * @param key - Optional key to compare objects by specific property
   * 
   * @throws {BadRequestException} When array contains zero or more than one required item
   * 
   * @example
   * // Simple comparison
   * this.assertContainsExactlyOne([2], [1, 2, 3]); // OK - exactly one match
   * this.assertContainsExactlyOne([5], [1, 2, 3]); // Throws - no matches
   * this.assertContainsExactlyOne([1, 2], [1, 2, 3]); // Throws - two matches
   * 
   * @example
   * // Object comparison by key
   * this.assertContainsExactlyOne(selectedItems, wishlistItems, 'Select one', 'id');
   */
  assertContainsExactlyOne<T>(
    array: T[],
    requiredItems: T[],
    message: string = 'Must provide exactly one required item',
    key?: keyof T
  ): asserts array is T[] {
    const found = requiredItems.filter(item => {
      if (key) {
        const itemValue = item[key];
        return array.some(item2 => item2[key] === itemValue);
      }
      return array.includes(item);
    });
    if (found.length !== 1) {
      throw new BadRequestException(message);
    }
  }

  /**
   * Asserts that condition is true
   */
  assert(
    condition: boolean,
    message: string = 'Validation failed'
  ): asserts condition is true {
    if (!condition) {
      throw new BadRequestException(message);
    }
  }
}
