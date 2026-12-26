import nomads from './assets/projects/nomads-1280.webp'
import nomadsSmall from './assets/projects/nomads-640.webp'
import onlineshop from './assets/projects/onlineshop-1280.webp'
import onlineshopSmall from './assets/projects/onlineshop-640.webp'
import presensi from './assets/projects/presensi-1280.webp'
import presensiSmall from './assets/projects/presensi-640.webp'
import quran from './assets/projects/quran-1280.webp'
import quranSmall from './assets/projects/quran-640.webp'
import simperpus from './assets/projects/simperpus-1280.webp'
import simperpusSmall from './assets/projects/simperpus-640.webp'
import topup from './assets/projects/topup-1280.webp'
import topupSmall from './assets/projects/topup-640.webp'
import v1 from './assets/projects/v1-1280.webp'
import v1Small from './assets/projects/v1-640.webp'

export const projects = [
  {
    name: 'FPM Attendance',
    image: presensi,
    small: presensiSmall,
    summary: 'School attendance taken with a fingerprint module and tracked in a responsive web dashboard.',
    tech: 'PHP, Bootstrap, Arduino'
  },
  {
    name: 'StoreGG',
    image: topup,
    small: topupSmall,
    summary: 'A web app where players top up their games.',
    tech: 'TypeScript, Next.js, Express'
  },
  {
    name: 'Travel Nomads',
    image: nomads,
    small: nomadsSmall,
    summary: 'Travel booking for island holidays, with a responsive interface.',
    tech: 'PHP, Laravel'
  },
  {
    name: 'SIMPERPUS',
    image: simperpus,
    small: simperpusSmall,
    summary: 'A library system for managing books, categories and returns.',
    tech: 'PHP, Bootstrap'
  },
  {
    name: 'Quran App',
    image: quran,
    small: quranSmall,
    summary: 'A mobile app for reading the Quran anywhere.',
    tech: 'Flutter'
  },
  {
    name: 'Euna Shop',
    image: onlineshop,
    small: onlineshopSmall,
    summary: 'An online shop built to be quick and convenient.',
    tech: 'Vue.js'
  },
  {
    name: 'Portfolio v1',
    image: v1,
    small: v1Small,
    summary: 'An earlier version of this site.',
    tech: 'Vue.js, Tailwind CSS'
  }
]

export const skills = [
  { label: 'Advanced', names: ['HTML', 'CSS', 'PHP', 'JavaScript', 'Laravel', 'Tailwind CSS'] },
  { label: 'Intermediate', names: ['Vue.js', 'Bootstrap'] },
  { label: 'Beginner', names: ['Node.js', 'React'] },
  { label: 'Tools', names: ['Git', 'GitHub', 'npm', 'MySQL'] }
]

export const contact = {
  email: 'developerbagas@gmail.com',
  github: 'https://github.com/bagasdevs',
  instagram: 'https://instagram.com/bagasdevs'
}
