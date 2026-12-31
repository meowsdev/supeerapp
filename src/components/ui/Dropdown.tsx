import { useRef, useState, type ComponentRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { colors } from '@/theme';

export type DropdownItem = {
  key: string;
  label: string;
  /** Drawn at the right of the row, before the tick: a price, a count. */
  trailing?: React.ReactNode;
};

type Props = {
  /** What the dropdown hangs under: the chip, the field, the button. */
  children: React.ReactNode;
  items: DropdownItem[];
  selectedKey?: string;
  onSelect: (key: string) => void;
  /**
   * The thing it hangs under fills the space it was given, instead of hugging its own content: half of a
   * `SegmentedTabs` track, a full-width field. Without it the two wrappers here have no size of their own,
   * so a child asking for `h-full` gets nothing to fill and collapses out of its place.
   */
  fill?: boolean;
};

const ROW_HEIGHT = 48;
const MENU_PADDING = 8;
const MIN_WIDTH = 240;
const EDGE = 12;

/**
 * A small list that opens where it was tapped and closes on the first pick —
 * for a short choice (two or three options). A long list (districts) still
 * uses a sheet; this would run off the screen.
 */
export function Dropdown({ children, items, selectedKey, onSelect, fill = false }: Props) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);

  const open = () => {
    anchor.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      const screen = Dimensions.get('window');
      const menuWidth = Math.max(width, MIN_WIDTH);
      const menuHeight = items.length * ROW_HEIGHT + MENU_PADDING * 2;
      const below = y + height + 6;
      // Not enough room under it: the list opens upwards instead.
      const top = below + menuHeight > screen.height - EDGE ? y - menuHeight - 6 : below;

      setBox({
        top: Math.max(EDGE, top),
        left: Math.min(Math.max(EDGE, x), screen.width - menuWidth - EDGE),
        width: menuWidth,
      });
    });
  };

  return (
    <View ref={anchor} collapsable={false} className={fill ? 'flex-1' : undefined}>
      <Pressable onPress={open} className={fill ? 'flex-1' : undefined}>
        {children}
      </Pressable>

      <Modal visible={Boolean(box)} transparent animationType="fade" onRequestClose={() => setBox(null)}>
        <Pressable className="flex-1" onPress={() => setBox(null)}>
          {box ? (
            <View
              style={{ top: box.top, left: box.left, width: box.width }}
              className="absolute rounded-2xl border border-line bg-white py-2 shadow-lg"
            >
              {items.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    onSelect(item.key);
                    setBox(null);
                  }}
                  style={{ height: ROW_HEIGHT }}
                  className="flex-row items-center gap-2 px-3.5"
                >
                  <AppText variant="body" numberOfLines={1} className="min-w-0 flex-1">
                    {item.label}
                  </AppText>
                  {item.trailing}
                  <View className="w-5 items-end">
                    {item.key === selectedKey ? (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={16}
                        color={colors.primary}
                        strokeWidth={2.4}
                      />
                    ) : null}
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
        </Pressable>
      </Modal>
    </View>
  );
}
