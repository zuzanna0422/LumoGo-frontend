import type { ImageSourcePropType } from 'react-native';

const manAvatar = require('../../assets/images/avatar-man.png');
const defaultAvatar = require('../../assets/images/avatar-woman.png');

export function getProfileAvatar(gender?: string | null): ImageSourcePropType {
  return gender?.trim().toLowerCase() === 'man' ? manAvatar : defaultAvatar;
}
