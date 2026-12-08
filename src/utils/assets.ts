/**
 * Screen mockup and background asset catalog
 * All paths correspond to public/assets/screen-mockups/
 */
export const SCREEN_ASSETS = {
  splash: '/assets/screen-mockups/screen_01_splash_screen.png',
  home: '/assets/screen-mockups/screen_02_home_menu.png',
  login: '/assets/screen-mockups/screen_03_login.png',
  register: '/assets/screen-mockups/screen_04_register.png',
  forgotPassword: '/assets/screen-mockups/screen_05_forgot_password.png',
  chapterSelection: '/assets/screen-mockups/screen_06_chapter_selection.png',
  chapterSelectionNew: '/assets/backgrounds/bg_chapter_selection_logo.png',
  mapChapter1: '/assets/screen-mockups/screen_07_map_chapter_01.png',
  mapChapter2: '/assets/screen-mockups/screen_08_map_chapter_02.png',
  mapChapter3: '/assets/screen-mockups/screen_09_map_chapter_03.png',
  levelDetail: '/assets/screen-mockups/screen_10_level_detail.png',
  // Note: the asset file has .png.png in filesystem
  memberQuiz: '/assets/screen-mockups/screen_11_gameplay_member_quiz.png.png',
  songQuiz: '/assets/screen-mockups/screen_12_gameplay_song_quiz.png',
  formationQuiz: '/assets/screen-mockups/screen_13_gameplay_formation_quiz.png',
  answerCorrect: '/assets/screen-mockups/screen_17_answer_correct_state.png',
  answerWrong: '/assets/screen-mockups/screen_18_answer_wrong_state.png',
  gamePause: '/assets/screen-mockups/screen_19_game_pause.png',
  levelResult: '/assets/screen-mockups/screen_20_level_result.png',
  chapterComplete: '/assets/screen-mockups/screen_21_chapter_complete.png',
  playerProfile: '/assets/backgrounds/bg_profile.png',
  leaderboard: '/assets/screen-mockups/screen_23_leaderboard.png',
  achievements: '/assets/screen-mockups/screen_24_achievements.png',
  dailyReward: '/assets/screen-mockups/screen_25_daily_reward.png',
  settings: '/assets/screen-mockups/screen_26_settings.png',
  notifications: '/assets/backgrounds/bg_notifications.png',
  aboutGame: '/assets/screen-mockups/screen_29_about_game.png',
} as const;

/**
 * 3D Cartoon Button Assets for Homepage
 * Location: public/assets/buttons/home/
 */
export const HOME_BUTTON_ASSETS = {
  startAdventure: '/assets/buttons/home/btn_start_adventure.png',
  chooseChapter: '/assets/buttons/home/btn_choose_chapter.png',
  leaderboard: '/assets/buttons/home/btn_leaderboard.png',
  achievements: '/assets/buttons/home/btn_achievements.png',
  dailyReward: '/assets/buttons/home/btn_daily_reward.png',
  profile: '/assets/buttons/home/btn_profile.png',
  notifications: '/assets/buttons/home/btn_notifications.png',
  settings: '/assets/buttons/home/btn_settings.png',
} as const;

/**
 * 3D Cartoon Chapter Container & Icon Assets
 * Location: public/assets/buttons/chapter/
 */
export const CHAPTER_BUTTON_ASSETS = {
  icons: {
    chapter1: '/assets/buttons/chapter/icons/icon_chapter_01.png',
    chapter2: '/assets/buttons/chapter/icons/icon_chapter_02.png',
    chapter3: '/assets/buttons/chapter/icons/icon_chapter_03.png',
  },
  containers: {
    chapter1: '/assets/buttons/chapter/containers/container_chapter_01.png',
    chapter2: '/assets/buttons/chapter/containers/container_chapter_02.png',
    chapter3: '/assets/buttons/chapter/containers/container_chapter_03.png',
  },
} as const;
