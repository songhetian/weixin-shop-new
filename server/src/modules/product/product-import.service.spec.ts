import { Test, TestingModule } from '@nestjs/testing';
import { ProductImportService } from './product-import.service';
import { ProductService } from './product.service';
import { TaskService } from '../task/task.service';

const mockTaskService = {
  updateImportTask: jest.fn().mockResolvedValue({}),
};

const mockProductService = {};

describe('ProductImportService', () => {
  let service: ProductImportService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductImportService,
        { provide: ProductService, useValue: mockProductService },
        { provide: TaskService, useValue: mockTaskService },
      ],
    }).compile();

    service = module.get<ProductImportService>(ProductImportService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should process import task and update status to completed', async () => {
    await service.importProducts('task-1', 'http://test.com/file.xlsx', 'admin-1');
    
    expect(mockTaskService.updateImportTask).toHaveBeenCalledWith(
      'task-1',
      expect.objectContaining({ status: 'processing' }),
    );
    
    expect(mockTaskService.updateImportTask).toHaveBeenCalledWith(
      'task-1',
      expect.objectContaining({ status: 'completed' }),
    );
  });
});
