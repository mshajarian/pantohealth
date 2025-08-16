import { Test, TestingModule } from '@nestjs/testing';
import { SignalsService } from '../src/signals/signals.service';

describe('SignalsService computeStatsFromPoints', () => {
  let service: SignalsService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignalsService,
        { provide: 'SignalModel', useValue: {} } as any
      ],
    }).compile();
    service = module.get(SignalsService);
  });

  it('computes min/max/avg correctly', () => {
    const points = [
      [100, [51, 12, 1.0]],
      [200, [51, 12, 2.0]],
      [300, [51, 12, 3.0]],
    ];
    const stats = service.computeStatsFromPoints(points);
    expect(stats.minSpeed).toBe(1.0);
    expect(stats.maxSpeed).toBe(3.0);
    expect(stats.avgSpeed).toBe(2.0);
  });

  it('handles empty gracefully', () => {
    const stats = service.computeStatsFromPoints([]);
    expect(stats.minSpeed).toBeUndefined();
    expect(stats.maxSpeed).toBeUndefined();
    expect(stats.avgSpeed).toBe(0);
  });
});
