import {
  IconAirConditioning,
  IconBolt,
  IconDroplet,
  IconPaint,
  IconSofa,
  IconBabyCarriage,
  IconTruck,
  IconVacuumCleaner,
  type TablerIcon,
} from "@tabler/icons-react";

// Single source of truth for service categories — used by the Home preview
// browser and by master onboarding's category picker alike.
export interface Category {
  id: string;
  name: string;
  icon: TablerIcon;
  priceFrom: number;
}

export const CATEGORIES: Category[] = [
  { id: "cleaning", name: "Клининг, уборка", icon: IconVacuumCleaner, priceFrom: 8000 },
  { id: "plumbing", name: "Сантехника", icon: IconDroplet, priceFrom: 9000 },
  { id: "electric", name: "Электрика", icon: IconBolt, priceFrom: 10000 },
  { id: "renovation", name: "Ремонт, отделка", icon: IconPaint, priceFrom: 12000 },
  { id: "furniture", name: "Сборка мебели", icon: IconSofa, priceFrom: 6000 },
  { id: "childcare", name: "Няни, сиделки", icon: IconBabyCarriage, priceFrom: 6000 },
  { id: "moving", name: "Грузчики, переезд", icon: IconTruck, priceFrom: 10000 },
  { id: "appliances", name: "Кондиционеры, техника", icon: IconAirConditioning, priceFrom: 15000 },
];

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
