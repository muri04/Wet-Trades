# Testing Infrastructure

This directory contains the testing setup and utilities for the application.

## Overview

- **Framework**: Vitest with React Testing Library
- **Environment**: jsdom (browser-like environment)
- **Mocking**: MSW (Mock Service Worker) for API mocking

## Structure

```
src/test/
├── setup.ts          # Global test setup and configuration
├── mocks/
│   └── handlers.ts   # MSW API mock handlers
└── README.md         # This file
```

## Running Tests

```bash
# Run tests in watch mode
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Writing Tests

### Component Tests

```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Hook Tests

```typescript
import { renderHook } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useMyHook } from './useMyHook';

describe('useMyHook', () => {
  it('should return correct value', () => {
    const { result } = renderHook(() => useMyHook());
    expect(result.current).toBe(expectedValue);
  });
});
```

## Best Practices

1. **Test user behavior, not implementation details**
2. **Use semantic queries** (getByRole, getByLabelText) over getByTestId
3. **Test accessibility** - ensure components work with screen readers
4. **Mock external dependencies** (API calls, localStorage, etc.)
5. **Keep tests focused** - one assertion per test when possible
