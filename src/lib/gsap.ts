import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const GSAP_EASE = 'power3.out';

export { gsap, ScrollTrigger };
