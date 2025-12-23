import { BusinessRuleViolationException } from '../../shared/exceptions/domain.exceptions';

export class ISBN {
  private readonly value: string;
  private readonly type: 'ISBN-10' | 'ISBN-13';

  private constructor(isbn: string, type: 'ISBN-10' | 'ISBN-13') {
    this.value = isbn;
    this.type = type;
  }

  static create(isbn: string): ISBN {
    // Remove hyphens and spaces
    const cleanedISBN = isbn.replace(/[-\s]/g, '');

    if (this.isValidISBN10(cleanedISBN)) {
      return new ISBN(cleanedISBN, 'ISBN-10');
    }

    if (this.isValidISBN13(cleanedISBN)) {
      return new ISBN(cleanedISBN, 'ISBN-13');
    }

    throw new BusinessRuleViolationException(`Invalid ISBN: ${isbn}`, { isbn });
  }

  private static isValidISBN10(isbn: string): boolean {
    if (isbn.length !== 10) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) {
      const digit = parseInt(isbn[i], 10);
      if (isNaN(digit)) return false;
      sum += digit * (10 - i);
    }

    const lastChar = isbn[9];
    const checkDigit = lastChar === 'X' ? 10 : parseInt(lastChar, 10);
    if (isNaN(checkDigit)) return false;

    sum += checkDigit;
    return sum % 11 === 0;
  }

  private static isValidISBN13(isbn: string): boolean {
    if (isbn.length !== 13) return false;

    let sum = 0;
    for (let i = 0; i < 13; i++) {
      const digit = parseInt(isbn[i], 10);
      if (isNaN(digit)) return false;
      sum += digit * (i % 2 === 0 ? 1 : 3);
    }

    return sum % 10 === 0;
  }

  getValue(): string {
    return this.value;
  }

  getType(): 'ISBN-10' | 'ISBN-13' {
    return this.type;
  }

  isISBN10(): boolean {
    return this.type === 'ISBN-10';
  }

  isISBN13(): boolean {
    return this.type === 'ISBN-13';
  }

  // Convert ISBN-10 to ISBN-13
  toISBN13(): ISBN {
    if (this.isISBN13()) {
      return this;
    }

    // ISBN-13 = 978 + first 9 digits of ISBN-10 + check digit
    const base = '978' + this.value.substring(0, 9);
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(base[i], 10) * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    const isbn13 = base + checkDigit;

    return new ISBN(isbn13, 'ISBN-13');
  }

  // Format with hyphens
  format(): string {
    if (this.isISBN10()) {
      // Format: X-XXX-XXXXX-X
      return `${this.value.substring(0, 1)}-${this.value.substring(1, 4)}-${this.value.substring(4, 9)}-${this.value.substring(9)}`;
    } else {
      // Format: XXX-X-XXX-XXXXX-X
      return `${this.value.substring(0, 3)}-${this.value.substring(3, 4)}-${this.value.substring(4, 7)}-${this.value.substring(7, 12)}-${this.value.substring(12)}`;
    }
  }

  equals(other: ISBN): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
