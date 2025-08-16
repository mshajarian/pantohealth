import { RabbitmqService } from '../src/rabbitmq/rabbitmq.service';

describe('RabbitmqService', () => {
  it('can be instantiated (no real connection)', () => {
    const svc = new RabbitmqService({ create: jest.fn() } as any);
    expect(svc).toBeDefined();
  });
});
