import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { SignalsService } from '../signals/signals.service';

@Injectable()
export class RabbitmqService implements OnModuleInit {
  private readonly logger = new Logger(RabbitmqService.name);
  private conn?: amqp.Connection;
  private ch?: amqp.Channel;

  constructor(private readonly signalsService: SignalsService) {}

  async onModuleInit() {
    const url = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
    const queue = process.env.XRAY_QUEUE || 'xray.queue';

    try {
      this.conn = await amqp.connect(url);
      this.ch = await this.conn.createChannel();
      await this.ch.assertQueue(queue, { durable: true });
      this.logger.log(`Connected to RabbitMQ. Consuming from "${queue}"...`);

      await this.ch.consume(queue, async (msg) => {
        if (!msg) return;
        try {
          const content = msg.content.toString();
          const payload = JSON.parse(content);

          const entries = Object.entries(payload);
          if (entries.length !== 1) {
            throw new Error('Invalid payload: expected single deviceId key');
          }
          const [deviceId, body]: any = entries[0];

          const baseTime = body?.time;
          const points = Array.isArray(body?.data) ? body.data : [];

          const speeds = points
            .map((p: any) => Array.isArray(p) && Array.isArray(p[1]) ? p[1][2] : undefined)
            .filter((v: any) => typeof v === 'number');

          const dataLength = points.length;
          const avgSpeed = speeds.length
            ? speeds.reduce((a: number, b: number) => a + b, 0) / speeds.length
            : 0;

          const dataVolume = Buffer.byteLength(JSON.stringify(payload));

          await this.signalsService.create({
            deviceId,
            time: new Date(baseTime),
            dataLength,
            dataVolume,
            minSpeed: speeds.length ? Math.min(...speeds) : undefined,
            maxSpeed: speeds.length ? Math.max(...speeds) : undefined,
            avgSpeed: +avgSpeed.toFixed(6),
          });

          this.ch!.ack(msg);
        } catch (err: any) {
          this.logger.error('Failed to process message', err?.stack || err);
          this.ch!.nack(msg, false, false); // discard bad messages
        }
      }, { noAck: false });
    } catch (err: any) {
      this.logger.error(`RabbitMQ init error: ${err?.message}`);
    }
  }
}
