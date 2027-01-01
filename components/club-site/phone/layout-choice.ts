'use client';
// Which phone layout her page is in while the club is still choosing (config `phoneLayoutSwitch`): what the visitor
// picked in the menu (layout-switch.tsx), kept in a cookie so the next woman's page opens the same way
// (lib/club-site/phone-layout.ts). Her page and the menu read it from here, so neither pulls in the other.
import { isPhoneChoice, PHONE_CHOICE_COOKIE } from '@/lib/club-site/phone-layout';
import { keptChoice } from '../kept-choice';

export const { pick: pickLayout, useShown: usePhoneChoice, useKept: useKeptChoice } = keptChoice(PHONE_CHOICE_COOKIE, isPhoneChoice);
