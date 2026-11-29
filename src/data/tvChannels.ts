import { TvChannel } from '../types';

export const INITIAL_TV_CHANNELS: TvChannel[] = [
  {
    id: 'thaipbs',
    name: 'Thai PBS HD (ไทยพีบีเอส)',
    channelNumber: '3',
    category: 'ข่าวสาร & สาระ',
    streamUrl: 'https://thaipbs-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '1080p Full HD',
    isWorking: true
  },
  {
    id: 'ch7',
    name: 'ช่อง 7HD (Channel 7 Thailand)',
    channelNumber: '35',
    category: 'วาไรตี้ ละคร ข่าวบันเทิง',
    streamUrl: 'https://ch7-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '1080p Full HD',
    isWorking: true
  },
  {
    id: 'thairath',
    name: 'ไทยรัฐทีวี 32 HD (Thairath TV)',
    channelNumber: '32',
    category: 'ข่าวสาร & วาไรตี้บันเทิง',
    streamUrl: 'https://thairath-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '1080p HD',
    isWorking: true
  },
  {
    id: 'amarin',
    name: 'อมรินทร์ทีวี 34 HD (Amarin TV)',
    channelNumber: '34',
    category: 'ทุบโต๊ะข่าว & สารคดี',
    streamUrl: 'https://amarin-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '1080p HD',
    isWorking: true
  },
  {
    id: 'one31',
    name: 'ช่อง ONE 31 (ช่องวัน)',
    channelNumber: '31',
    category: 'ละคร ซีรีส์ วาไรตี้',
    streamUrl: 'https://one31-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '720p HD',
    isWorking: true
  },
  {
    id: 'pptv',
    name: 'PPTV HD 36 (พีพีทีวี กีฬา)',
    channelNumber: '36',
    category: 'กีฬา ข่าวสาร มอเตอร์สปอร์ต',
    streamUrl: 'https://pptv-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '1080p HD',
    isWorking: true
  },
  {
    id: 'mcot_hd',
    name: 'ช่อง 9 MCOT HD (อสมท)',
    channelNumber: '30',
    category: 'ข่าว สาระ การศึกษา',
    streamUrl: 'https://stream.mcot.net/live/hd.m3u8',
    resolution: '1080p HD',
    isWorking: true
  },
  {
    id: 'tnn16',
    name: 'TNN ช่อง 16 (ทันโลก ทันเศรษฐกิจ)',
    channelNumber: '16',
    category: 'ข่าวเศรษฐกิจและการเงิน',
    streamUrl: 'https://tnn-live.cdn.byteark.com/live/playlist.m3u8',
    resolution: '720p HD',
    isWorking: true
  }
];
