import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: string | number): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(numPrice);
}

export function formatTimeRemaining(endTime: string | Date): string {
  const end = new Date(endTime);
  const now = new Date();
  const diff = end.getTime() - now.getTime();

  if (diff <= 0) {
    return 'Ended';
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  if (days > 0) {
    return `${days}d ${hours}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  } else {
    return `${seconds}s`;
  }
}

export function getTimeUrgency(endTime: string | Date): 'normal' | 'warning' | 'critical' {
  const end = new Date(endTime);
  const now = new Date();
  const diff = end.getTime() - now.getTime();
  const hours = diff / (1000 * 60 * 60);

  if (hours <= 1) return 'critical';
  if (hours <= 24) return 'warning';
  return 'normal';
}

export function generateUserId(): string {
  return `user-${Math.random().toString(36).substr(2, 9)}`;
}

export function getUserId(): string {
  let userId = localStorage.getItem('userId');
  if (!userId) {
    userId = generateUserId();
    localStorage.setItem('userId', userId);
  }
  return userId;
}

export function getUserName(): string {
  let userName = localStorage.getItem('userName');
  if (!userName) {
    userName = `User${Math.floor(Math.random() * 9999)}`;
    localStorage.setItem('userName', userName);
  }
  return userName;
}
