export enum ToppingType {
  PEPPERONI = 'Pepperoni',
  MUSHROOM = 'Mushroom',
  OLIVE = 'Olive',
  BASIL = 'Basil',
  PINEAPPLE = 'Pineapple',
  BACON = 'Bacon',
  SHRIMP = 'Shrimp',
  EGG = 'Egg',
  CHILI = 'Chili'
}

export interface ToppingData {
  id: string;
  type: ToppingType;
  x: number;
  z: number;
  rotation: number;
  scale: number;
}

export interface Quest {
  id: string;
  customerName: string;
  location: string;
  request: string; // The dialogue/order text
  personality: string; // Hidden context for the AI judge
  difficulty: 'Easy' | 'Medium' | 'Hard';
  hint: string; // A subtle clue to help the player
}

export interface DeliveryQuest {
  customerName: string;
  location: string;
  scenario: string;
  reaction: string;
  tip: number;
  rating: number;
  success: boolean; // Did the user fulfill the quest?
}