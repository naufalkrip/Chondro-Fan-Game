export interface CustomButtonAssetSpec {
  id:
    | 'chondro_adventure'
    | 'chondro_snap'
    | 'character'
    | 'achievement'
    | 'leaderboard'
    | 'admin'
    | 'profile';
  label: string;
  fileName: string;
  src: string;
  displayWidth: number;
  displayHeight: number;
  recommendedWidth2x: number;
  recommendedHeight2x: number;
}

/**
 * Central configuration for custom transparent PNG buttons on the Main Menu.
 * To replace any button, upload the matching PNG file into:
 *   public/assets/buttons/<fileName>
 *
 * No gameplay code changes are needed after uploading.
 */
export const CUSTOM_BUTTON_ASSETS: Record<CustomButtonAssetSpec['id'], CustomButtonAssetSpec> = {
  chondro_adventure: {
    id: 'chondro_adventure',
    label: 'CHONDRO ADVENTURE',
    fileName: 'chondro_adventure.png',
    src: '/assets/chondro_adventure.png',
    displayWidth: 224,
    displayHeight: 72,
    recommendedWidth2x: 448,
    recommendedHeight2x: 144,
  },
  chondro_snap: {
    id: 'chondro_snap',
    label: 'CHONDRO SNAP',
    fileName: 'chondro_snap.png',
    src: '/assets/chondro_snap.png',
    displayWidth: 224,
    displayHeight: 72,
    recommendedWidth2x: 448,
    recommendedHeight2x: 144,
  },
  character: {
    id: 'character',
    label: 'CHARACTER',
    fileName: 'character.png',
    src: '/assets/character.png',
    displayWidth: 84,
    displayHeight: 48,
    recommendedWidth2x: 168,
    recommendedHeight2x: 96,
  },
  achievement: {
    id: 'achievement',
    label: 'ACHIEVEMENT',
    fileName: 'achievment.png',
    src: '/assets/achievment.png',
    displayWidth: 84,
    displayHeight: 48,
    recommendedWidth2x: 168,
    recommendedHeight2x: 96,
  },
  leaderboard: {
    id: 'leaderboard',
    label: 'LEADERBOARD',
    fileName: 'leaderboard.png',
    src: '/assets/leaderboard.png',
    displayWidth: 84,
    displayHeight: 48,
    recommendedWidth2x: 168,
    recommendedHeight2x: 96,
  },
  admin: {
    id: 'admin',
    label: 'ADMIN',
    fileName: 'admin.png',
    src: '/assets/admin.png',
    displayWidth: 84,
    displayHeight: 48,
    recommendedWidth2x: 168,
    recommendedHeight2x: 96,
  },
  profile: {
    id: 'profile',
    label: 'PROFILE AVATAR',
    fileName: 'profile_avatar.png',
    src: '/assets/profile_avatar.png',
    displayWidth: 40,
    displayHeight: 40,
    recommendedWidth2x: 96,
    recommendedHeight2x: 96,
  },
};
