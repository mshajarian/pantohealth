import * as amqp from 'amqplib';
import { ProducerService } from './producer.service';

async function bootstrap() {
  const url = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
  const queue = process.env.XRAY_QUEUE || 'xray.queue';
  const interval = Number(process.env.PRODUCER_INTERVAL_MS || 1500);

  const conn = await amqp.connect(url);
  const ch = await conn.createChannel();
  await ch.assertQueue(queue, { durable: true });

  const producer = new ProducerService(ch, queue);

  // Send a few messages at intervals
  let sent = 0;
  const timer = setInterval(async () => {
    const payload = producer.buildSamplePayload();
    const ok = ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), { persistent: true });
    console.log('Published sample payload', ok ? 'OK' : 'FAILED');
    sent++;
    if (sent >= 5) {
      clearInterval(timer);
      setTimeout(async () => {
        await ch.close();
        await conn.close();
        console.log('Producer finished.');
      }, 500);
    }
  }, interval);
}

bootstrap().catch((e) => {
  console.error('Producer error:', e);
  process.exit(1);
});
