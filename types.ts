
export interface Profile {
  id: string;
  name: string;
  age: number;
  major: string;
  year: string;
  bio: string;
  photos: string[];
  interests: string[];
  university: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
}

export interface Match {
  id: string;
  profile: Profile;
  lastMessage?: string;
  timestamp: number;
  messages: Message[];
}

export type ViewState = 'swipe' | 'matches' | 'profile' | 'chat';
