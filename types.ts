export interface Group {
  id: number;
  name: string;
  members: number[];
}

export enum ThemeType {
  DEFAULT = 'default',
  ANIMALS = 'animals',
  SPACE = 'space',
  HEROES = 'heroes',
  FOOD = 'food',
  COLORS = 'colors',
  KOREAN_TRADITION = 'korean_tradition'
}

export const THEME_LABELS: Record<ThemeType, string> = {
  [ThemeType.DEFAULT]: '기본 (1모둠, 2모둠...)',
  [ThemeType.ANIMALS]: '귀여운 동물',
  [ThemeType.SPACE]: '신비한 우주',
  [ThemeType.HEROES]: '슈퍼 히어로',
  [ThemeType.FOOD]: '맛있는 음식',
  [ThemeType.COLORS]: '다채로운 색깔',
  [ThemeType.KOREAN_TRADITION]: '우리나라 전통'
};