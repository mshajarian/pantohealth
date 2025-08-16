import sample from './sample-data.json';

export class ProducerService {
  constructor(private ch: any, private queue: string) {}

  // Returns payload in the expected format (with deviceId as the top-level key)
  buildSamplePayload() {
    // Clone the imported sample and optionally tweak time to "now"
    const now = Date.now();
    const deviceId = Object.keys(sample)[0];
    const body: any = (sample as any)[deviceId];

    const payload: any = {};
    payload[deviceId] = {
      time: now,
      data: body.data
    };
    return payload;
  }
}
