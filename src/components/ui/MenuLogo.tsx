import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

/*
 * The menu mark on the header: the supeer heart with the three dots sitting in
 * a white disc at its corner — one button that says "this opens the menu".
 *
 * It is `assets/images/menu-logo.svg` drawn in code, the way `BrandLoader`
 * draws the loading heart: this app has no SVG loader in Metro, and a PNG of a
 * logo goes soft on a dense screen. The colours below are the artwork's own
 * stops, copied from that file — a logo is a drawing, not a themed surface, so
 * it does not follow the tokens and must never be recoloured here.
 *
 * The file's alpha mask is a ClipPath here: the masked shape is fully opaque,
 * so clipping to it gives the same picture, and react-native-svg clips more
 * reliably than it masks.
 */

const HEART_CLIP =
  'M17.6533 3.31055C19.903 1.62113 23.6477 0.560506 27.9385 3.19238C32.479 5.97774 34.1861 13.9259 27.8672 21.9404L27.8701 21.9434C26.3529 23.867 24.3732 25.7945 21.8594 27.6553C19.3854 29.4864 18.1479 30.4023 16.002 30.4023C13.8562 30.4022 12.6193 29.4862 10.1455 27.6553L9.54688 27.2041C-2.80245 17.6882 -1.48132 6.59282 4.06152 3.19238C8.35226 0.560449 12.098 1.62107 14.3477 3.31055L16 4.5459L17.6533 3.31055ZM18.1582 11.5352C17.9638 11.5399 17.7686 11.5949 17.5938 11.7041L14.0957 13.8906C13.5582 14.2266 12.9507 14.3823 12.3506 14.3672C12.9521 14.3832 13.5609 14.2273 14.0996 13.8906L17.5977 11.7041C17.7713 11.5956 17.9651 11.5407 18.1582 11.5352Z';

const COOL_WING =
  'M14.3472 3.31042L16.002 4.54816L10.5265 8.72343C9.00183 9.88606 8.86355 12.1308 10.234 13.4718C11.2716 14.487 12.8691 14.6601 14.1 13.8908L17.5979 11.7046C18.0621 11.4145 18.6678 11.5029 19.0298 11.9135L27.8703 21.9433C26.353 23.867 24.3732 25.7948 21.8593 27.6556C19.3853 29.4867 18.1483 30.4022 16.0023 30.4022C13.8564 30.4022 12.6194 29.4867 10.1455 27.6557L10.1454 27.6556C-2.84336 18.0418 -1.56917 6.64637 4.06195 3.19224C8.35269 0.560309 12.0976 1.62094 14.3472 3.31042Z';

const WARM_WING =
  'M27.9384 3.19224C32.4794 5.97779 34.1871 13.9279 27.8659 21.9433L19.0254 11.9135C18.6634 11.5029 18.0576 11.4145 17.5935 11.7046L14.0956 13.8908C12.8647 14.6601 11.2672 14.487 10.2296 13.4718C8.85915 12.1308 8.99742 9.88606 10.5221 8.72343L15.9976 4.54816L17.653 3.31042C19.9027 1.62094 23.6475 0.560308 27.9384 3.19224Z';

/** The white seam where the two wings meet. */
const SEAM =
  'M27.1157 22.6038C27.284 22.8089 27.5251 22.9355 27.7899 22.9521C28.0545 22.9689 28.3211 22.8743 28.5271 22.6927C28.7331 22.5112 28.8604 22.2585 28.877 21.9939C28.8938 21.7291 28.7985 21.4741 28.6161 21.2813C28.2878 20.934 27.9594 20.5868 27.6311 20.2395C24.8959 17.3463 22.1607 14.4532 19.4255 11.56C18.9024 10.9746 17.9641 10.8692 17.3399 11.298C16.1993 12.0675 15.0588 12.8369 13.9183 13.6063C12.8897 14.3329 11.3317 14.2442 10.3613 13.3364C9.4199 12.5102 9.1038 11.0257 9.6599 9.8384C9.85437 9.41011 10.1519 9.02509 10.5221 8.72266C10.1318 8.99847 9.80164 9.36651 9.57043 9.79374C8.91146 10.9719 9.10494 12.5984 10.0979 13.6056C11.1123 14.7024 12.9333 14.9799 14.273 14.1738C15.4643 13.4857 16.6557 12.7977 17.8471 12.1096C18.1124 11.9597 18.4612 12.0421 18.6252 12.2655C21.152 15.3422 23.6789 18.419 26.2058 21.4958C26.5091 21.8652 26.8124 22.2345 27.1157 22.6038Z';

/** The three menu dots in the white disc, top to bottom. */
const DOTS = [
  'M23.7441 21C23.7441 20.7239 23.968 20.5 24.2441 20.5C24.5203 20.5 24.7441 20.7239 24.7441 21C24.7441 21.2761 24.5203 21.5 24.2441 21.5C23.968 21.5 23.7441 21.2762 23.7441 21Z',
  'M23.7441 23.998C23.7441 23.7219 23.968 23.498 24.2441 23.498C24.5203 23.498 24.7441 23.7219 24.7441 23.998C24.7441 24.2742 24.5203 24.498 24.2441 24.498C23.968 24.498 23.7441 24.2742 23.7441 23.998Z',
  'M23.7441 26.9941C23.7441 26.718 23.968 26.4941 24.2441 26.4941C24.5203 26.4941 24.7441 26.718 24.7441 26.9941C24.7441 27.2703 24.5203 27.4941 24.2441 27.4941C23.968 27.4941 23.7441 27.2703 23.7441 26.9941Z',
];

export function MenuLogo({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Defs>
        <ClipPath id="menu-logo-heart">
          <Path d={HEART_CLIP} />
        </ClipPath>

        <LinearGradient
          id="menu-logo-cool"
          x1="4.13866"
          y1="6.19562"
          x2="26.0242"
          y2="22.765"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FFD60C" />
          <Stop offset="0.5" stopColor="#38C792" />
          <Stop offset="1" stopColor="#3388FE" />
        </LinearGradient>

        <LinearGradient
          id="menu-logo-warm"
          x1="15.7045"
          y1="5"
          x2="29.6294"
          y2="19.0743"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FF63A0" />
          <Stop offset="1" stopColor="#EA4335" />
        </LinearGradient>
      </Defs>

      <G clipPath="url(#menu-logo-heart)">
        <Path d={COOL_WING} fill="url(#menu-logo-cool)" />
        <Path d={WARM_WING} fill="url(#menu-logo-warm)" />
        <Path d={SEAM} fill="#FFFFFF" />
      </G>

      <Circle cx={24} cy={24} r={8} fill="#FFFFFF" />

      {DOTS.map((dot) => (
        <Path
          key={dot}
          d={dot}
          stroke="#202124"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
    </Svg>
  );
}
