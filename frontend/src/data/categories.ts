import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'cat-textbooks',
    name: 'Textbooks',
    slug: 'textbooks',
    description: 'Course textbooks, reference manuals, and competitive prep guides',
    iconName: 'BookOpen',
  },
  {
    id: 'cat-calculators',
    name: 'Calculators',
    slug: 'calculators',
    description: 'Scientific and programmable calculators for exams and labs',
    iconName: 'Calculator',
  },
  {
    id: 'cat-drawing',
    name: 'Drawing & Drafting',
    slug: 'drawing-drafting',
    description: 'Mini drafters, sheet holders, scales, and engineering graphics kits',
    iconName: 'Compass',
  },
  {
    id: 'cat-lab',
    name: 'Lab Gear',
    slug: 'lab-gear',
    description: 'Lab coats, safety goggles, aprons, and workshop apparel',
    iconName: 'FlaskConical',
  },
  {
    id: 'cat-instruments',
    name: 'Instruments',
    slug: 'instruments',
    description: 'Multimeters, breadboards, Arduino kits, and workshop tools',
    iconName: 'Wrench',
  },
  {
    id: 'cat-stationery',
    name: 'Stationery',
    slug: 'stationery',
    description: 'Geometry boxes, graph pads, binders, and desk supplies',
    iconName: 'PenTool',
  },
  {
    id: 'cat-notes',
    name: 'Notes & Study Material',
    slug: 'notes-study',
    description: 'Handwritten notes, solved PYQ booklets, and lab records',
    iconName: 'FileText',
  },
  {
    id: 'cat-other',
    name: 'Other',
    slug: 'other',
    description: 'Hostel essentials, adapters, stands, and useful campus gear',
    iconName: 'Package',
  },
];
