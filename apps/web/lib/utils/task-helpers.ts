import { DiscordPayload } from '@/lib/types';
import { TaskFormData } from './validators';

export function formDataToPayload(data: TaskFormData): DiscordPayload {
  const payload: DiscordPayload = {};

  if (data.payloadContent) {
    payload.content = data.payloadContent;
  }

  if (data.payloadUsername) {
    payload.username = data.payloadUsername;
  }

  if (data.embedTitle || data.embedDescription) {
    payload.embeds = [
      {
        title: data.embedTitle,
        description: data.embedDescription,
        color: data.embedColor ? parseInt(data.embedColor, 16) : 3066993,
      },
    ];
  }

  return payload;
}

export function payloadToFormData(payload: DiscordPayload): Partial<TaskFormData> {
  return {
    payloadContent: payload.content || '',
    payloadUsername: payload.username || '',
    embedTitle: payload.embeds?.[0]?.title || '',
    embedDescription: payload.embeds?.[0]?.description || '',
    embedColor: payload.embeds?.[0]?.color?.toString(16) || '',
  };
}
