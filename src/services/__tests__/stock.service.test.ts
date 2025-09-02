import { stockService } from '../stock.service';
import { apiService } from '../api';
import { CreateStockData, UpdateStockData } from '../stock.service';

// Mock do apiService
jest.mock('../api');
const mockedApiService = apiService as jest.Mocked<typeof apiService>;

describe('StockService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should fetch all stocks successfully', async () => {
      const mockStocks = [
        {
          id: '1',
          productId: 'product-1',
          storeId: 'store-1',
          quantity: 10,
          minQuantity: 5,
          maxQuantity: 100,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockedApiService.get.mockResolvedValue({
        data: mockStocks,
        status: 200,
      });

      const result = await stockService.getAll();

      expect(result).toEqual(mockStocks);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock');
    });

    it('should handle API errors', async () => {
      const errorMessage = 'API Error';
      mockedApiService.get.mockRejectedValue(new Error(errorMessage));

      await expect(stockService.getAll()).rejects.toThrow(errorMessage);
    });
  });

  describe('getById', () => {
    it('should fetch stock by id successfully', async () => {
      const mockStock = {
        id: '1',
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 10,
        minQuantity: 5,
        maxQuantity: 100,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiService.get.mockResolvedValue({
        data: mockStock,
        status: 200,
      });

      const result = await stockService.getById('1');

      expect(result).toEqual(mockStock);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock/1');
    });
  });

  describe('getByStore', () => {
    it('should fetch stocks by store id successfully', async () => {
      const mockStocks = [
        {
          id: '1',
          productId: 'product-1',
          storeId: 'store-1',
          quantity: 10,
          minQuantity: 5,
          maxQuantity: 100,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockedApiService.get.mockResolvedValue({
        data: mockStocks,
        status: 200,
      });

      const result = await stockService.getByStore('store-1');

      expect(result).toEqual(mockStocks);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock?storeId=store-1');
    });
  });

  describe('getByProduct', () => {
    it('should fetch stocks by product id successfully', async () => {
      const mockStocks = [
        {
          id: '1',
          productId: 'product-1',
          storeId: 'store-1',
          quantity: 10,
          minQuantity: 5,
          maxQuantity: 100,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockedApiService.get.mockResolvedValue({
        data: mockStocks,
        status: 200,
      });

      const result = await stockService.getByProduct('product-1');

      expect(result).toEqual(mockStocks);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock?productId=product-1');
    });
  });

  describe('create', () => {
    it('should create stock successfully', async () => {
      const createData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 10,
        minQuantity: 5,
        maxQuantity: 100,
        location: 'A1',
        status: 'active',
      };

      const mockCreatedStock = {
        id: '1',
        ...createData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiService.post.mockResolvedValue({
        data: mockCreatedStock,
        status: 201,
      });

      const result = await stockService.create(createData);

      expect(result).toEqual(mockCreatedStock);
      expect(mockedApiService.post).toHaveBeenCalledWith('/stock', createData);
    });
  });

  describe('update', () => {
    it('should update stock successfully', async () => {
      const updateData: UpdateStockData = {
        id: '1',
        quantity: 15,
        minQuantity: 10,
      };

      const mockUpdatedStock = {
        id: '1',
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 15,
        minQuantity: 10,
        maxQuantity: 100,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiService.patch.mockResolvedValue({
        data: mockUpdatedStock,
        status: 200,
      });

      const result = await stockService.update(updateData);

      expect(result).toEqual(mockUpdatedStock);
      expect(mockedApiService.patch).toHaveBeenCalledWith('/stock/1', updateData);
    });
  });

  describe('delete', () => {
    it('should delete stock successfully', async () => {
      mockedApiService.delete.mockResolvedValue({
        data: undefined,
        status: 200,
      });

      await stockService.delete('1');

      expect(mockedApiService.delete).toHaveBeenCalledWith('/stock/1');
    });
  });

  describe('updateQuantity', () => {
    it('should update quantity successfully', async () => {
      const mockUpdatedStock = {
        id: '1',
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 20,
        minQuantity: 5,
        maxQuantity: 100,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiService.patch.mockResolvedValue({
        data: mockUpdatedStock,
        status: 200,
      });

      const result = await stockService.updateQuantity('1', 20);

      expect(result).toEqual(mockUpdatedStock);
      expect(mockedApiService.patch).toHaveBeenCalledWith('/stock/1/quantity', { quantity: 20 });
    });
  });

  describe('updateQuantityByProductAndStore', () => {
    it('should update quantity by product and store successfully', async () => {
      const mockUpdatedStock = {
        id: '1',
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 25,
        minQuantity: 5,
        maxQuantity: 100,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockedApiService.patch.mockResolvedValue({
        data: mockUpdatedStock,
        status: 200,
      });

      const result = await stockService.updateQuantityByProductAndStore('product-1', 'store-1', 25);

      expect(result).toEqual(mockUpdatedStock);
      expect(mockedApiService.patch).toHaveBeenCalledWith('/stock/product-1/store-1/quantity', { quantity: 25 });
    });
  });

  describe('getLowStock', () => {
    it('should fetch low stock without threshold', async () => {
      const mockStocks = [
        {
          id: '1',
          productId: 'product-1',
          storeId: 'store-1',
          quantity: 5,
          minQuantity: 5,
          maxQuantity: 100,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockedApiService.get.mockResolvedValue({
        data: mockStocks,
        status: 200,
      });

      const result = await stockService.getLowStock();

      expect(result).toEqual(mockStocks);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock/low-stock');
    });

    it('should fetch low stock with threshold', async () => {
      const mockStocks = [
        {
          id: '1',
          productId: 'product-1',
          storeId: 'store-1',
          quantity: 3,
          minQuantity: 5,
          maxQuantity: 100,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockedApiService.get.mockResolvedValue({
        data: mockStocks,
        status: 200,
      });

      const result = await stockService.getLowStock(5);

      expect(result).toEqual(mockStocks);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock/low-stock?threshold=5');
    });
  });

  describe('getStockAlerts', () => {
    it('should fetch stock alerts successfully', async () => {
      const mockAlerts = {
        lowStock: [
          {
            id: '1',
            productId: 'product-1',
            storeId: 'store-1',
            quantity: 5,
            minQuantity: 5,
            maxQuantity: 100,
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        outOfStock: [
          {
            id: '2',
            productId: 'product-2',
            storeId: 'store-1',
            quantity: 0,
            minQuantity: 5,
            maxQuantity: 100,
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        totalAlerts: 2,
      };

      mockedApiService.get.mockResolvedValue({
        data: mockAlerts,
        status: 200,
      });

      const result = await stockService.getStockAlerts();

      expect(result).toEqual(mockAlerts);
      expect(mockedApiService.get).toHaveBeenCalledWith('/stock/alerts');
    });
  });

  describe('validateStockData', () => {
    it('should return no errors for valid data', () => {
      const validData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 10,
        minQuantity: 5,
        maxQuantity: 100,
      };

      const errors = stockService.validateStockData(validData);

      expect(errors).toHaveLength(0);
    });

    it('should return error for missing productId', () => {
      const invalidData: CreateStockData = {
        productId: '',
        storeId: 'store-1',
        quantity: 10,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Product ID is required');
    });

    it('should return error for missing storeId', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: '',
        quantity: 10,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Store ID is required');
    });

    it('should return error for negative quantity', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: -5,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Quantity cannot be negative');
    });

    it('should return error for negative minQuantity', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 10,
        minQuantity: -5,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Min quantity cannot be negative');
    });

    it('should return error for negative maxQuantity', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 10,
        maxQuantity: -5,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Max quantity cannot be negative');
    });

    it('should return error when minQuantity > maxQuantity', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 10,
        minQuantity: 20,
        maxQuantity: 15,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Min quantity cannot be greater than max quantity');
    });

    it('should return error when quantity < minQuantity', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 3,
        minQuantity: 5,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Quantity cannot be less than min quantity');
    });

    it('should return error when quantity > maxQuantity', () => {
      const invalidData: CreateStockData = {
        productId: 'product-1',
        storeId: 'store-1',
        quantity: 150,
        maxQuantity: 100,
      };

      const errors = stockService.validateStockData(invalidData);

      expect(errors).toContain('Quantity cannot be greater than max quantity');
    });
  });
});




