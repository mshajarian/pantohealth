import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SignalDocument = HydratedDocument<Signal>;

@Schema({ timestamps: true })
export class Signal {
  @Prop({ required: true }) deviceId!: string;
  @Prop({ required: true }) time!: Date;
  @Prop({ required: true }) dataLength!: number;
  @Prop() dataVolume?: number;
  @Prop() minSpeed?: number;
  @Prop() maxSpeed?: number;
  @Prop() avgSpeed?: number;
}

export const SignalSchema = SchemaFactory.createForClass(Signal);
