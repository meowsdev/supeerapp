import {
  GoogleSans_400Regular,
  GoogleSans_500Medium,
  GoogleSans_600SemiBold,
  GoogleSans_700Bold,
} from '@expo-google-fonts/google-sans';
import { NotoSansBengali_400Regular } from '@expo-google-fonts/noto-sans-bengali';
import {
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_600SemiBold,
  Roboto_700Bold,
} from '@expo-google-fonts/roboto';

/**
 * Two faces, by how much there is to read (owner, 2026-12-31):
 *
 * - **Google Sans** for the short things — a title, a tab, a chip, a button,
 *   a price, a label. It carries Bangla as well as Latin, so these read the
 *   same in both languages.
 * - **Roboto** for the long things — a paragraph, a description, a caption.
 *   It is built for reading at length, and it is Android's own face, so a
 *   sentence looks native on the phone.
 *
 * **Roboto has no Bangla.** So the long steps fall back to Noto Sans Bengali
 * while the app is in Bangla — one weight, because every long step is regular.
 * Without it a Bangla paragraph would be left to whatever face the phone
 * happens to substitute, which differs between Android versions and iOS.
 *
 * The names here are what `global.css` names in its `--font-*` tokens; React
 * Native picks a weight by family name, not by `font-weight`.
 */
export const brandFonts = {
  GoogleSans_400Regular,
  GoogleSans_500Medium,
  GoogleSans_600SemiBold,
  GoogleSans_700Bold,
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_600SemiBold,
  Roboto_700Bold,
  NotoSansBengali_400Regular,
};
