import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, ScrollView, TextInput, View } from 'react-native';
import type { ComponentRef } from 'react';
import type { KeyboardEvent, ScrollViewProps, TextInputProps } from 'react-native';

type InputInstance = ComponentRef<typeof TextInput>;
type FocusHandler = (input: InputInstance, focused: boolean) => void;
const FormFocus = createContext<FocusHandler | null>(null);
const FIELD_GAP = 20;

// The native window may already have resized. Only compensate for the
// keyboard overlap that remains (not its entire height).
export function keyboardOverlap(bottom: number, keyboardTop: number | null) {
  return keyboardTop === null ? 0 : Math.max(0, Math.ceil(bottom - keyboardTop));
}

export function focusedFieldOffset(offset: number, top: number, bottom: number, fieldTop: number, fieldBottom: number) {
  if (bottom <= top) return offset;
  if (fieldBottom > bottom - FIELD_GAP) {
    return Math.max(0, offset + fieldBottom - bottom + FIELD_GAP);
  }
  if (fieldTop < top + FIELD_GAP) {
    return Math.max(0, offset + fieldTop - top - FIELD_GAP);
  }
  return offset;
}

// A bounded scroll viewport, shared by every screen with editable fields.
// Measures actual window coordinates to also handle Android edge-to-edge.
export function KeyboardAwareScrollView({ style, onScroll, onLayout, children, ...props }: ScrollViewProps) {
  const frame = useRef<ComponentRef<typeof View>>(null);
  const viewport = useRef<ComponentRef<typeof View>>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const focused = useRef<InputInstance | null>(null);
  const keyboardTop = useRef<number | null>(null);
  const offset = useRef(0);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);
  const [overlap, setOverlap] = useState(0);

  const reveal = useCallback(() => {
    const input = focused.current;
    if (!input?.isFocused() || !viewport.current || Platform.OS === 'web') return;
    viewport.current.measureInWindow((_x, top, _width, height) => {
      if (!alive.current || focused.current !== input || !input.isFocused()) return;
      input.measureInWindow((_ix, y, _iw, h) => {
        if (!alive.current || focused.current !== input || !input.isFocused() || h <= 0) return;
        const bottom = Math.min(top + height, keyboardTop.current ?? Infinity);
        const next = focusedFieldOffset(offset.current, top, bottom, y, y + h);
        if (Math.abs(next - offset.current) > 2) scroll.current?.scrollTo({ y: next, animated: true });
      });
    });
  }, []);

  const scheduleReveal = useCallback(() => {
    if (pending.current !== null) clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      pending.current = null;
      reveal();
    }, 100);
  }, [reveal]);

  const syncFrame = useCallback(() => {
    if (Platform.OS === 'web') return;
    if (!focused.current?.isFocused()) {
      setOverlap(0);
      return;
    }
    frame.current?.measureInWindow((_x, y, _w, height) => {
      if (!alive.current) return;
      setOverlap(keyboardOverlap(y + height, keyboardTop.current));
      scheduleReveal();
    });
  }, [scheduleReveal]);

  const handleFocus = useCallback<FocusHandler>((input, isFocused) => {
    if (!isFocused) {
      if (focused.current === input) focused.current = null;
      return;
    }
    focused.current = input;
    keyboardTop.current = Keyboard.metrics()?.screenY ?? null;
    syncFrame();
    scheduleReveal();
  }, [syncFrame, scheduleReveal]);

  useEffect(() => {
    alive.current = true;
    if (Platform.OS === 'web') return;
    const show = (event: KeyboardEvent) => {
      keyboardTop.current = event.endCoordinates.screenY;
      syncFrame();
    };
    const hide = () => {
      keyboardTop.current = null;
      if (pending.current !== null) clearTimeout(pending.current);
      pending.current = null;
      setOverlap(0);
    };
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', show),
      Keyboard.addListener('keyboardDidHide', hide),
    ];
    if (Platform.OS === 'ios') {
      subscriptions.push(Keyboard.addListener('keyboardWillShow', show));
      subscriptions.push(Keyboard.addListener('keyboardWillChangeFrame', show));
      subscriptions.push(Keyboard.addListener('keyboardWillHide', hide));
    }
    return () => {
      alive.current = false;
      subscriptions.forEach(subscription => subscription.remove());
      if (pending.current !== null) clearTimeout(pending.current);
    };
  }, [syncFrame]);

  return (
    <FormFocus.Provider value={handleFocus}>
      <View ref={frame} collapsable={false} style={{ flex: 1, minHeight: 0 }} onLayout={syncFrame}>
        <View ref={viewport} collapsable={false} style={{ flex: 1, minHeight: 0, marginBottom: overlap }} onLayout={scheduleReveal}>
          <ScrollView
            {...props}
            ref={scroll}
            style={[{ flex: 1 }, style]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'none'}
            scrollEventThrottle={16}
            onLayout={event => { onLayout?.(event); scheduleReveal(); }}
            onScroll={event => { offset.current = event.nativeEvent.contentOffset.y; onScroll?.(event); }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </FormFocus.Provider>
  );
}

export function KeyboardAwareTextInput({ onFocus, onBlur, ...props }: TextInputProps) {
  const input = useRef<InputInstance>(null);
  const handleFocus = useContext(FormFocus);
  return (
    <TextInput
      {...props}
      ref={input}
      onFocus={event => { if (input.current) handleFocus?.(input.current, true); onFocus?.(event); }}
      onBlur={event => { if (input.current) handleFocus?.(input.current, false); onBlur?.(event); }}
    />
  );
}
