import { Test, TestingModule } from '@nestjs/testing';
import { ProductExportService } from './product-export.service';
import { ProductService } from './product.service';
import { TaskService } from '../task/task.service';

const mockTaskService = {
  updateExportTask: jest.fn().mockResolvedValue({}),
};

const mockProductService = {
  findAll: jest.fn().mockResolvedValue([{ id: 'p1' }, { id: 'p2' }]),
};

describe('ProductExportService', () => {
  let service: ProductExportService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductExportService,
        { provide: ProductService, useValue: mockProductService },
        { provide: TaskService, useValue: mockTaskService },
      ],
    }).compile();

    service = module.get<ProductExportService>(ProductExportService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should process export task and update status to completed', async () => {
    await service.exportProducts('task-1', {}, 'admin-1');
    
    expect(mockTaskService.updateExportTask).toHaveBeenCalledWith(
      'task-1',
      expect.objectContaining({ status: 'processing' }),
    );
    
    expect(mockProductService.findAll).toHaveBeenCalled();
    
    expect(mockTaskService.updateExportTask).toHaveBeenCalledWith(
      'task-1',
      expect.objectContaining({ status: 'completed', fileUrl: expect.any(String) }),
    );
  });
});
