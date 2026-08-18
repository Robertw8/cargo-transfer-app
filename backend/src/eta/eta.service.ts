import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { calculateHaversineDistanceMeters } from './haversine.util';

export type EtaResult = {
  distanceMeters: number;
  etaMinutes: number;
};

@Injectable()
export class EtaService {
  constructor(private readonly configService: ConfigService) {}

  calculate(params: {
    driverLat: number;
    driverLng: number;
    meetingLat: number;
    meetingLng: number;
  }): EtaResult {
    const distanceMeters = calculateHaversineDistanceMeters(
      params.driverLat,
      params.driverLng,
      params.meetingLat,
      params.meetingLng
    );

    const averageSpeedKmh = this.configService.get<number>('AVERAGE_SPEED_KMH', 35);
    const metersPerMinute = (averageSpeedKmh * 1000) / 60;
    const etaMinutes = Math.max(1, Math.ceil(distanceMeters / metersPerMinute));

    return {
      distanceMeters,
      etaMinutes
    };
  }
}
