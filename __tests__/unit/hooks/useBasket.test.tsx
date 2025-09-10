import { renderHook, act } from '@testing-library/react-hooks';
import { useBasket } from '../../../hooks/useBasket';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('useBasket Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    test('should initialize with empty basket', () => {
      const { result } = renderHook(() => useBasket());
      
      expect(result.current.items).toEqual([]);
      expect(result.current.total).toBe(0);
      expect(result.current.itemCount).toBe(0);
    });
  });

  describe('Adding Items', () => {
    test('should add item to basket', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 10, quantity: 1 };
      
      act(() => {
        result.current.addItem(item);
      });
      
      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0]).toEqual(item);
      expect(result.current.total).toBe(10);
      expect(result.current.itemCount).toBe(1);
    });

    test('should increase quantity for existing item', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 10, quantity: 1 };
      
      act(() => {
        result.current.addItem(item);
        result.current.addItem(item);
      });
      
      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].quantity).toBe(2);
      expect(result.current.total).toBe(20);
      expect(result.current.itemCount).toBe(2);
    });
  });

  describe('Removing Items', () => {
    test('should remove item from basket', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 10, quantity: 1 };
      
      act(() => {
        result.current.addItem(item);
        result.current.removeItem('1');
      });
      
      expect(result.current.items).toHaveLength(0);
      expect(result.current.total).toBe(0);
      expect(result.current.itemCount).toBe(0);
    });

    test('should decrease quantity for existing item', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 10, quantity: 1 };
      
      act(() => {
        result.current.addItem(item);
        result.current.addItem(item);
        result.current.removeItem('1');
      });
      
      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].quantity).toBe(1);
      expect(result.current.total).toBe(10);
      expect(result.current.itemCount).toBe(1);
    });
  });

  describe('Updating Quantities', () => {
    test('should update item quantity', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 10, quantity: 1 };
      
      act(() => {
        result.current.addItem(item);
        result.current.updateQuantity('1', 3);
      });
      
      expect(result.current.items[0].quantity).toBe(3);
      expect(result.current.total).toBe(30);
      expect(result.current.itemCount).toBe(3);
    });

    test('should remove item when quantity is 0', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 10, quantity: 1 };
      
      act(() => {
        result.current.addItem(item);
        result.current.updateQuantity('1', 0);
      });
      
      expect(result.current.items).toHaveLength(0);
      expect(result.current.total).toBe(0);
      expect(result.current.itemCount).toBe(0);
    });
  });

  describe('Clearing Basket', () => {
    test('should clear all items', () => {
      const { result } = renderHook(() => useBasket());
      const item1 = { id: '1', name: 'Test Item 1', price: 10, quantity: 1 };
      const item2 = { id: '2', name: 'Test Item 2', price: 20, quantity: 1 };
      
      act(() => {
        result.current.addItem(item1);
        result.current.addItem(item2);
        result.current.clearBasket();
      });
      
      expect(result.current.items).toHaveLength(0);
      expect(result.current.total).toBe(0);
      expect(result.current.itemCount).toBe(0);
    });
  });

  describe('Basket Calculations', () => {
    test('should calculate total correctly with multiple items', () => {
      const { result } = renderHook(() => useBasket());
      const item1 = { id: '1', name: 'Test Item 1', price: 10, quantity: 2 };
      const item2 = { id: '2', name: 'Test Item 2', price: 15, quantity: 1 };
      
      act(() => {
        result.current.addItem(item1);
        result.current.addItem(item2);
      });
      
      expect(result.current.total).toBe(35); // (10 * 2) + (15 * 1)
      expect(result.current.itemCount).toBe(3);
    });

    test('should handle decimal prices', () => {
      const { result } = renderHook(() => useBasket());
      const item = { id: '1', name: 'Test Item', price: 9.99, quantity: 2 };
      
      act(() => {
        result.current.addItem(item);
      });
      
      expect(result.current.total).toBe(19.98);
      expect(result.current.itemCount).toBe(2);
    });
  });
});
