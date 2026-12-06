import * as zustand from 'zustand';
import * as zustandMiddleware from 'zustand/middleware';
import * as zustandShallow from 'zustand/shallow';
import * as clsx from 'clsx';
import * as twMerge from 'tailwind-merge';
import * as cva from 'class-variance-authority';
import * as slot from '@radix-ui/react-slot';
import * as dialog from '@radix-ui/react-dialog';
import * as label from '@radix-ui/react-label';
import * as nextThemes from 'next-themes';
const m = o => Object.assign({ __esModule: true }, o);
Object.assign(window.__RT, {
  'zustand': m(zustand), 'zustand/middleware': m(zustandMiddleware), 'zustand/shallow': m(zustandShallow),
  'clsx': m(clsx), 'tailwind-merge': m(twMerge), 'class-variance-authority': m(cva),
  '@radix-ui/react-slot': m(slot), '@radix-ui/react-dialog': m(dialog), '@radix-ui/react-label': m(label),
  'next-themes': m(nextThemes),
});
