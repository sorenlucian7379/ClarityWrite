import { ToneOption } from '../types';

export interface SampleTextItem {
  id: string;
  label: string;
  tone: ToneOption;
  text: string;
}

export const SAMPLE_TEXTS: SampleTextItem[] = [
  {
    id: 'email',
    label: 'Email Draft',
    tone: 'Professional / Email',
    text: `Hi Sarah,

I hope your doing well. I wanted to follow up on the quarterly budget report that I send you last Tuesday, because the finance team need our final numbers by tomorrow afternoon. There was a few discrepancies in the marketing expenses, which we should probably discuss about before submitting it.

Please let me know if your available for a quick call today at 3 PM, looking forward to hear from you soon.

Best regards,
Alex`,
  },
  {
    id: 'essay',
    label: 'Essay Paragraph',
    tone: 'Academic',
    text: `Urban green spaces plays a crucial role in modern cities, yet their importance are often overlooked during rapid infrastructure development. Studies has consistently shown that neighborhoods with accessible parks experiences lower ambient temperatures and improved mental wellbeing among residents. However, city planners frequently prioritizes short term commercial gains over long-term environmental sustainability, this leads to fragmented ecosystems that fails to support local biodiversity.`,
  },
  {
    id: 'casual',
    label: 'Casual Message',
    tone: 'Casual',
    text: `Hey everyone! Just a quick heads up that were moving the Friday team lunch to 1:00 PM instead of noon because half of us is stuck in a client workshop. Dont forget to fill out the menu form by Thursday night so the restaurant know how much food to prepare. Its gonna be super fun and everyone are invited to bring there favorite board game!`,
  },
];
