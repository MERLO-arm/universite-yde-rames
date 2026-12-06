import campusHero640 from './images/webp/campus_hero_yaounde_1796524837833-640.webp';
import campusHero1024 from './images/webp/campus_hero_yaounde_1796524837833-1024.webp';
import campusHero1600 from './images/webp/campus_hero_yaounde_1796524837833-1600.webp';

import library640 from './images/webp/academic_library_hall_1796524838457-640.webp';
import library1024 from './images/webp/academic_library_hall_1796524838457-1024.webp';
import library1600 from './images/webp/academic_library_hall_1796524838457-1600.webp';

import scienceLab640 from './images/webp/science_research_lab_1796524839052-640.webp';
import scienceLab1024 from './images/webp/science_research_lab_1796524839052-1024.webp';
import scienceLab1600 from './images/webp/science_research_lab_1796524839052-1600.webp';

import graduation640 from './images/webp/graduation_commencement_1796524841170-640.webp';
import graduation1024 from './images/webp/graduation_commencement_1796524841170-1024.webp';
import graduation1600 from './images/webp/graduation_commencement_1796524841170-1600.webp';

import rector640 from './images/webp/rector_portrait_1796524840906-640.webp';
import rector1024 from './images/webp/rector_portrait_1796524840906-1024.webp';

import studentLife640 from './images/webp/campus_student_life_1796524841146-640.webp';
import studentLife1024 from './images/webp/campus_student_life_1796524841146-1024.webp';
import studentLife1600 from './images/webp/campus_student_life_1796524841146-1600.webp';

/**
 * Optimized WebP institutional assets fingerprinted by Vite.
 */
export const INSTITUTIONAL_IMAGES = {
  campusHero: campusHero1600,
  library: library1024,
  scienceLab: scienceLab1024,
  graduation: graduation1024,
  rector: rector1024,
  studentLife: studentLife1024,
} as const;

export interface ResponsiveImageMeta {
  srcSet: string;
  width: number;
  height: number;
}

/**
 * Responsive srcset and intrinsic dimensions for each built-in institutional WebP asset.
 * Consumed automatically by SafeImage to serve the smallest suitable variant and prevent CLS.
 */
export const INSTITUTIONAL_RESPONSIVE_MAP: Record<string, ResponsiveImageMeta> = {
  [campusHero1600]: {
    srcSet: `${campusHero640} 640w, ${campusHero1024} 1024w, ${campusHero1600} 1376w`,
    width: 1376,
    height: 768,
  },
  [library1024]: {
    srcSet: `${library640} 640w, ${library1024} 1024w, ${library1600} 1200w`,
    width: 1024,
    height: 764,
  },
  [scienceLab1024]: {
    srcSet: `${scienceLab640} 640w, ${scienceLab1024} 1024w, ${scienceLab1600} 1200w`,
    width: 1024,
    height: 764,
  },
  [graduation1024]: {
    srcSet: `${graduation640} 640w, ${graduation1024} 1024w, ${graduation1600} 1200w`,
    width: 1024,
    height: 764,
  },
  [rector1024]: {
    srcSet: `${rector640} 640w, ${rector1024} 896w`,
    width: 896,
    height: 1200,
  },
  [studentLife1024]: {
    srcSet: `${studentLife640} 640w, ${studentLife1024} 1024w, ${studentLife1600} 1376w`,
    width: 1024,
    height: 572,
  },
};
