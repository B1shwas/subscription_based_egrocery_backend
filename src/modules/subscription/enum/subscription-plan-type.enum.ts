export enum SubscriptionPlanType {
  // By Size
  SINGLE = 'single',
  COUPLE = 'couple',
  FAMILY = 'family',
  LARGE_FAMILY = 'large_family',

  // By Diet
  HEALTHY = 'healthy',
  VEGETARIAN = 'vegetarian',
  VEGAN = 'vegan',
  KETO = 'keto',
  GLUTEN_FREE = 'gluten_free',

  // By Type
  FRESH_PRODUCE = 'fresh_produce',
  PANTRY_STAPLES = 'pantry_staples',
  BREAKFAST_ESSENTIALS = 'breakfast_essentials',
  SNACK_BOX = 'snack_box',

  // By Flexibility
  FIXED = 'fixed',
  CUSTOMIZABLE = 'customizable',

  // By Budget
  BASIC = 'basic',
  PREMIUM = 'premium',
}
