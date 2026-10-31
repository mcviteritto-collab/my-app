// The 21-day Daniel Fast (Daniel 1:12 and 10:2–3): plant foods and water, with a daily reading.

export const DANIEL_FAST_LENGTH = 21;
export const DANIEL_FAST_PLAN_ID = 'daniel-fast';

export const DANIEL_FAST_EAT = [
  'Fruits and vegetables (fresh, frozen or canned with no added sugar)',
  'Whole grains: oats, brown rice, quinoa, whole-wheat pasta',
  'Beans, lentils and chickpeas',
  'Nuts, seeds and natural nut butters',
  'Olive or avocado oil, herbs and spices',
  'Water (plus unsweetened plant milk in recipes)',
];

export const DANIEL_FAST_AVOID = [
  'Meat, fish, eggs and dairy',
  'Sugar and sweeteners, including honey and maple syrup',
  'White flour, white rice and yeast bread',
  'Fried and highly processed foods',
  'Coffee, soda, energy drinks and alcohol',
];

export type FastDay = { ref: string; focus: string; prayer: string };

export const DANIEL_FAST_DAYS: FastDay[] = [
  { ref: 'Daniel 1', focus: 'Choosing God’s way', prayer: 'Lord, help me purpose in my heart to honor You, like Daniel did.' },
  { ref: 'Matthew 6:16-18', focus: 'Fasting in secret', prayer: 'Let this fast be between You and me, not for anyone’s praise.' },
  { ref: 'Isaiah 58:6-11', focus: 'The fast God chooses', prayer: 'Show me who I can serve and help this week.' },
  { ref: 'Daniel 2', focus: 'Asking for wisdom', prayer: 'God, give me wisdom for the decision in front of me.' },
  { ref: 'Psalm 63:1-8', focus: 'Thirsting for God', prayer: 'When I feel hungry today, let it remind me how much I need You.' },
  { ref: 'Daniel 3', focus: 'Standing firm', prayer: 'Give me courage to stand for You even when it’s hard.' },
  { ref: 'Joel 2:12-13', focus: 'Return with all your heart', prayer: 'I turn back to You with my whole heart. Thank You for Your grace.' },
  { ref: 'Daniel 4', focus: 'Humility', prayer: 'Keep me humble. Everything good I have comes from You.' },
  { ref: 'Matthew 4:1-4', focus: 'Not by bread alone', prayer: 'Feed me with Your Word today, more than any food could.' },
  { ref: 'Daniel 5', focus: 'Living with integrity', prayer: 'Search my life and show me anything I need to change.' },
  { ref: 'Ezra 8:21-23', focus: 'Guidance and protection', prayer: 'Lead my steps and protect my family.' },
  { ref: 'Daniel 6', focus: 'A daily prayer habit', prayer: 'Like Daniel, help me meet with You every day, no matter what.' },
  { ref: 'Nehemiah 1', focus: 'Praying for others', prayer: 'I lift up my city, my church and the people I love to You.' },
  { ref: 'Daniel 7', focus: 'God’s kingdom lasts forever', prayer: 'When the world feels shaky, remind me that You are in control.' },
  { ref: 'Esther 4:12-17', focus: 'For such a time as this', prayer: 'Use me right where I am, for Your purpose.' },
  { ref: 'Daniel 8', focus: 'Patience to understand', prayer: 'Give me patience when I don’t understand Your timing.' },
  { ref: 'Acts 13:1-3', focus: 'Seeking direction', prayer: 'Show me clearly what You are calling me to do next.' },
  { ref: 'Daniel 9:1-19', focus: 'Confession', prayer: 'I confess where I’ve fallen short. Thank You for Your mercy.' },
  { ref: '2 Chronicles 7:14', focus: 'Humble yourselves and pray', prayer: 'Heal what is broken in me and in my land.' },
  { ref: 'Daniel 10', focus: 'Your prayers are heard', prayer: 'Thank You for hearing me from the first day I prayed.' },
  { ref: 'Daniel 12', focus: 'Finishing well', prayer: 'Thank You for carrying me through this fast. Help me keep these habits.' },
];

/** Bible Gateway, King James Version. */
export function readingUrl(ref: string) {
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=KJV`;
}
