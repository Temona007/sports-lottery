const DEMO_LOTTERIES = [
  {
    id: 'football-champions',
    name: 'Champions Cup Draw',
    sport: 'Football',
    icon: '⚽',
    color: '#22c55e',
    prize: 50000,
    ticketPrice: 2,
    pickCount: 5,
    maxNumber: 49,
    drawDate: '2026-07-15T20:00:00',
    status: 'active',
    description: 'Pick 5 numbers inspired by legendary jersey numbers.'
  },
  {
    id: 'basketball-slam',
    name: 'Slam Dunk Jackpot',
    sport: 'Basketball',
    icon: '🏀',
    color: '#f97316',
    prize: 25000,
    ticketPrice: 2,
    pickCount: 5,
    maxNumber: 49,
    drawDate: '2026-07-12T19:30:00',
    status: 'active',
    description: 'Five lucky numbers for the hardwood heroes draw.'
  },
  {
    id: 'tennis-ace',
    name: 'Grand Slam Ace',
    sport: 'Tennis',
    icon: '🎾',
    color: '#eab308',
    prize: 15000,
    ticketPrice: 2,
    pickCount: 4,
    maxNumber: 36,
    drawDate: '2026-07-10T14:00:00',
    status: 'active',
    description: 'Match 4 numbers on the centre court draw.'
  },
  {
    id: 'hockey-puck',
    name: 'Puck Luck Lottery',
    sport: 'Hockey',
    icon: '🏒',
    color: '#3b82f6',
    prize: 20000,
    ticketPrice: 2,
    pickCount: 5,
    maxNumber: 49,
    drawDate: '2026-07-08T18:00:00',
    status: 'active',
    description: 'Ice-cold numbers for a hot prize pool.'
  },
  {
    id: 'baseball-home',
    name: 'Home Run Millions',
    sport: 'Baseball',
    icon: '⚾',
    color: '#ef4444',
    prize: 35000,
    ticketPrice: 2,
    pickCount: 6,
    maxNumber: 49,
    drawDate: '2026-07-05T17:00:00',
    status: 'closed',
    description: 'Six numbers — swing for the fences.'
  },
  {
    id: 'soccer-world',
    name: 'World Cup Fever',
    sport: 'Football',
    icon: '🌍',
    color: '#8b5cf6',
    prize: 100000,
    ticketPrice: 5,
    pickCount: 6,
    maxNumber: 49,
    drawDate: '2026-06-28T21:00:00',
    status: 'closed',
    description: 'The biggest sports lottery of the season.'
  }
];

const DEMO_RESULTS = [
  {
    lotteryId: 'baseball-home',
    name: 'Home Run Millions',
    sport: 'Football',
    icon: '⚾',
    color: '#ef4444',
    drawDate: '2026-07-05T17:00:00',
    winningNumbers: [7, 14, 23, 31, 42, 49],
    winners: 2,
    prizePerWinner: 17500
  },
  {
    lotteryId: 'soccer-world',
    name: 'World Cup Fever',
    sport: 'Football',
    icon: '🌍',
    color: '#8b5cf6',
    drawDate: '2026-06-28T21:00:00',
    winningNumbers: [3, 10, 21, 33, 44, 48],
    winners: 1,
    prizePerWinner: 100000
  },
  {
    lotteryId: 'legacy-draw-1',
    name: 'Super Bowl Special',
    sport: 'American Football',
    icon: '🏈',
    color: '#6366f1',
    drawDate: '2026-06-15T20:00:00',
    winningNumbers: [12, 18, 27, 35, 41],
    winners: 3,
    prizePerWinner: 8333
  }
];
