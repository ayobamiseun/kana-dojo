import { describe, it, expect } from 'vitest';
import { detectLanguage } from '../lib/languageDetection';

describe('detectLanguage', () => {
  it('detects hiragana, katakana and kanji as Japanese', () => {
    expect(detectLanguage('こんにちは').language).toBe('ja');
    expect(detectLanguage('カタカナ').language).toBe('ja');
    expect(detectLanguage('日本語').language).toBe('ja');
  });

  it('detects plain Latin text as English', () => {
    expect(detectLanguage('Good morning').language).toBe('en');
  });

  it('detects half-width katakana as Japanese', () => {
    const result = detectLanguage('ｺﾝﾆﾁﾊ');
    expect(result.language).toBe('ja');
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it('counts the iteration mark and rarer kanji as Japanese', () => {
    // 々 (U+3005) and 㐂 (U+3402, CJK Extension A)
    expect(detectLanguage('々').language).toBe('ja');
    expect(detectLanguage('㐂').language).toBe('ja');
  });

  it('keeps mostly-English text with a little Japanese as English', () => {
    expect(detectLanguage('The word ｶﾞ is a particle').language).toBe('en');
  });
});
