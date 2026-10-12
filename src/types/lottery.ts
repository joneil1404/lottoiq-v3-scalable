export type Draw = {
  date: Date;
  primary: number[];
  bonus?: number;
};

export type LotteryGame = {
  id: string;
  name: string;
  primaryMin: number;
  primaryMax: number;
  primaryCount: number;
  bonusMin?: number;
  bonusMax?: number;
  drawDays?: string[];
  dataSource: {
    type: 'socrata';
    url: string;
    parser: (row: Record<string, unknown>) => Draw | null;
  };
};

export type WindowOption = '10' | '20' | '50' | '365' | 'all';

export type NumberMetric = {
  number: number;
  hits: number;
  lastSeen: number;
  momentum: number;
  averageGap: number | null;
  longestGap: number;
};
