import { matches } from '@/shared/utils/text';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqRepository {
  list(): Promise<FaqItem[]>;
}

export function filterFaq(faq: FaqItem[], search: string): FaqItem[] {
  return faq.filter(({ question, answer }) => matches(`${question} ${answer}`, search));
}
