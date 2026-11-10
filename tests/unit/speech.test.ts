import { describe, expect, it } from 'vitest';
import { spokenText } from '../../src/speech';

describe('spoken text', () => {
  it('Malay voices say kabar; the screen keeps khabar', () => {
    expect(spokenText('Apa khabar?', 'ms')).toBe('Apa kabar?');
    expect(spokenText('Khabar baik, terima kasih.', 'ms-MY')).toBe('Kabar baik, terima kasih.');
    expect(spokenText('surat khabar', 'ms')).toBe('surat kabar');
  });
  it('leaves other words and other languages alone', () => {
    expect(spokenText('versi akhir', 'ms')).toBe('versi akhir');
    expect(spokenText('khabar', 'en')).toBe('khabar');
  });
});
