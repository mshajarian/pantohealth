import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Signal } from './schemas/signal.schema';
import { CreateSignalDto } from './dto/create-signal.dto';
import { UpdateSignalDto } from './dto/update-signal.dto';
import { QuerySignalDto } from './dto/query-signal.dto';

@Injectable()
export class SignalsService {
  constructor(@InjectModel(Signal.name) private model: Model<Signal>) {}

  async create(dto: {
    deviceId: string;
    time: Date;
    dataLength: number;
    dataVolume?: number;
    minSpeed?: number;
    maxSpeed?: number;
    avgSpeed?: number;
  }) {
    return this.model.create(dto);
  }

  async createFromDto(dto: CreateSignalDto) {
    return this.model.create({
      ...dto,
      time: new Date(dto.time),
    });
  }

  async findAll(q: QuerySignalDto) {
    const filter: any = {};
    if (q.deviceId) filter.deviceId = q.deviceId;
    if (q.from || q.to) {
      filter.time = {};
      if (q.from) filter.time.$gte = new Date(q.from);
      if (q.to) filter.time.$lte = new Date(q.to);
    }
    if (q.minSpeed !== undefined || q.maxSpeed !== undefined) {
      filter.avgSpeed = {};
      if (q.minSpeed !== undefined) filter.avgSpeed.$gte = q.minSpeed;
      if (q.maxSpeed !== undefined) filter.avgSpeed.$lte = q.maxSpeed;
    }

    const limit = q.limit ?? 20;
    const offset = q.offset ?? 0;

    const [items, total] = await Promise.all([
      this.model.find(filter).sort({ time: -1 }).skip(offset).limit(limit).exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return { items, total, limit, offset };
  }

  async findOne(id: string) {
    return this.model.findById(id).exec();
  }

  async update(id: string, dto: UpdateSignalDto) {
    if (dto.time) (dto as any).time = new Date(dto.time);
    return this.model.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  async remove(id: string) {
    return this.model.findByIdAndDelete(id).exec();
  }

  // helpers for unit tests
  computeStatsFromPoints(points: any[]) {
    const speeds = points
      .map((p: any) => Array.isArray(p) && Array.isArray(p[1]) ? p[1][2] : undefined)
      .filter((v: any) => typeof v === 'number') as number[];
    if (!speeds.length) return { minSpeed: undefined, maxSpeed: undefined, avgSpeed: 0 };
    const minSpeed = Math.min(...speeds);
    const maxSpeed = Math.max(...speeds);
    const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    return { minSpeed, maxSpeed, avgSpeed: +avgSpeed.toFixed(6) };
  }
}
