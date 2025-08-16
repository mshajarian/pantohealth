import { ProducerService } from '../src/producer.service';

describe('ProducerService', () => {
  it('buildSamplePayload should wrap sample under deviceId key', () => {
    const svc = new ProducerService({} as any, 'xray.queue');
    const payload = svc.buildSamplePayload();
    const keys = Object.keys(payload);
    expect(keys.length).toBe(1);
    expect(payload[keys[0]].data).toBeDefined();
  });
});
