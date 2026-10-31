// Scripture is from the King James Version (public domain), so it's safe to use in a paid app.
export type Verse = { ref: string; text: string; reflection: string };

export const VERSES: Verse[] = [
  {
    ref: 'Lamentations 3:22–23',
    text: 'It is of the LORD’s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.',
    reflection: 'Yesterday doesn’t decide today. Every morning is a fresh start.',
  },
  {
    ref: 'Philippians 4:13',
    text: 'I can do all things through Christ which strengtheneth me.',
    reflection: 'You don’t have to do this in your own strength.',
  },
  {
    ref: 'Isaiah 40:31',
    text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.',
    reflection: 'Strength is renewed, not earned. Show up and let it grow.',
  },
  {
    ref: '1 Corinthians 6:20',
    text: 'For ye are bought with a price: therefore glorify God in your body, and in your spirit, which are God’s.',
    reflection: 'Caring for your body is a way of saying thank you.',
  },
  {
    ref: 'Joshua 1:9',
    text: 'Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.',
    reflection: 'Nervous about starting? You’re not walking in alone.',
  },
  {
    ref: '1 Timothy 4:8',
    text: 'For bodily exercise profiteth little: but godliness is profitable unto all things, having promise of the life that now is, and of that which is to come.',
    reflection: 'Train your body, but keep first things first.',
  },
  {
    ref: 'Galatians 6:9',
    text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.',
    reflection: 'Results take time. Keep sowing — the harvest is coming.',
  },
  {
    ref: 'Hebrews 12:1',
    text: '…let us lay aside every weight, and the sin which doth so easily beset us, and let us run with patience the race that is set before us.',
    reflection: 'It’s your race, at your pace. Patience wins it.',
  },
  {
    ref: 'Psalm 118:24',
    text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.',
    reflection: 'Move today because you get to, not because you have to.',
  },
  {
    ref: '2 Timothy 1:7',
    text: 'For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.',
    reflection: 'Swap “I can’t” for “I’ll try.” Fear doesn’t get the last word.',
  },
  {
    ref: '1 Corinthians 10:31',
    text: 'Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.',
    reflection: 'Even meal prep can be an act of worship.',
  },
  {
    ref: 'Colossians 3:23',
    text: 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men.',
    reflection: 'Give today’s workout your whole heart — even if it’s just 10 minutes.',
  },
  {
    ref: 'Psalm 139:14',
    text: 'I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works; and that my soul knoweth right well.',
    reflection: 'You’re not fixing something broken. You’re caring for something wonderful.',
  },
  {
    ref: 'Nehemiah 8:10',
    text: '…for the joy of the LORD is your strength.',
    reflection: 'Find something to be glad about in today’s session.',
  },
  {
    ref: 'Matthew 11:28',
    text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',
    reflection: 'Rest days are part of the plan. Rest without guilt.',
  },
  {
    ref: 'Isaiah 41:10',
    text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee.',
    reflection: 'When it gets hard, you have help.',
  },
  {
    ref: '3 John 1:2',
    text: 'Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth.',
    reflection: 'Health for your body and your soul — both matter.',
  },
];

/** Same verse all day, a new one each day. */
export function verseOfTheDay(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return VERSES[dayOfYear % VERSES.length];
}

export const POST_WORKOUT_PRAYERS = [
  'Lord, thank You for the breath in my lungs and the strength You gave me today. Help me keep showing up, one day at a time. Amen.',
  'Father, thank You for this body and for the chance to care for it. Give me patience with my progress and joy in the journey. Amen.',
  'God, I gave what I had today and that is enough. Renew my strength for tomorrow and keep my heart grateful. Amen.',
  'Lord, when I want to quit, remind me that You are with me. Thank You for today’s small win. Amen.',
];

export const REFLECTION_PROMPTS = [
  'What’s one thing your body did today that you’re thankful for?',
  'Where did you feel God’s strength when it got hard?',
  'Who could you encourage today the way you were encouraged?',
  'What would you tell yourself on day one, now that you’ve finished this?',
];

export function postWorkoutMoment(count: number) {
  return {
    prayer: POST_WORKOUT_PRAYERS[count % POST_WORKOUT_PRAYERS.length],
    prompt: REFLECTION_PROMPTS[count % REFLECTION_PROMPTS.length],
  };
}

/** One-tap goals on the Goals tab. */
export const FAITH_GOALS = [
  { title: 'Morning devotional', target: 7, unit: 'days' },
  // Unit "workouts" means finishing a workout (which ends with a prayer) counts automatically.
  { title: 'Pray with each workout', target: 10, unit: 'workouts' },
  { title: 'Memorize a verse each week', target: 4, unit: 'verses' },
  { title: 'Write 3 things I’m grateful for', target: 7, unit: 'days' },
];
