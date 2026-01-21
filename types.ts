
export enum ToolType {
  IMAGE = 'image',
  VIDEO = 'video',
  SPEECH = 'speech'
}

export interface VoiceOption {
  id: string;
  name: string;
  description: string;
  prebuiltVoice: string;
}

export const VOICES: VoiceOption[] = [
  { id: 'chintu', name: 'Chintu (Child)', description: 'A playful and refined child voice', prebuiltVoice: 'Puck' },
  { id: 'viraj', name: 'Viraj (Male)', description: 'A strong and deep male narrator', prebuiltVoice: 'Kore' },
  { id: 'kanika', name: 'Kanika (Female)', description: 'Professional female narrator voice', prebuiltVoice: 'Zephyr' },
  { id: 'monika', name: 'Monika (Female 2)', description: 'Warm and expressive female voice', prebuiltVoice: 'Puck' } // Mapping to available voices as specified in guidelines
];
