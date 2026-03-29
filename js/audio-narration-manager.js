/**
 * Управляет озвучкой слайда: локальный аудиофайл (приоритет) или Web Speech API (fallback).
 */
export class AudioNarrationManager {
  constructor({ lang = 'ru-RU' } = {}) {
    this.lang = lang;
    this.audioElement = null;
    this.speechVoice = null;
  }

  preloadVoices() {
    this.speechVoice = this.#getRussianVoice();
  }

  stop() {
    window.speechSynthesis.cancel();
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.audioElement.src = '';
      this.audioElement = null;
    }
  }

  /**
   * @param {Object} params
   * @param {string} [params.text]
   * @param {string} [params.audioSrc]
   * @param {Function} [params.onFallback]
   */
  async play({ text, audioSrc, onFallback } = {}) {
    this.stop();

    if (audioSrc) {
      try {
        const audio = new Audio(audioSrc);
        audio.preload = 'auto';
        this.audioElement = audio;
        await audio.play();
        return;
      } catch (error) {
        if (typeof onFallback === 'function') onFallback(error);
      }
    }

    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this.lang;
    utterance.rate = 1;
    utterance.pitch = 1;
    if (!this.speechVoice) this.speechVoice = this.#getRussianVoice();
    if (this.speechVoice) utterance.voice = this.speechVoice;
    window.speechSynthesis.speak(utterance);
  }

  #getRussianVoice() {
    const voices = window.speechSynthesis.getVoices();
    return voices.find((voice) => voice.lang === this.lang) || voices.find((voice) => voice.lang.toLowerCase().startsWith('ru')) || null;
  }
}
